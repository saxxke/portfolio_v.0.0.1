import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

// Run against a local Astro dev or preview server. Append --hero-only for a quick visual pass.
const args = process.argv.slice(2)
const home = new URL(args.find(arg => !arg.startsWith('--')) ?? 'http://localhost:4321/')
const heroOnly = args.includes('--hero-only')
const sizes = [[1440, 900], [390, 844], [768, 1024]]
const failures = new Set()
await mkdir('.review', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
  .catch(() => chromium.launch({ channel: 'msedge' }))
  .catch(() => chromium.launch())

async function review([width, height]) {
  const page = await browser.newPage({ viewport: { width, height } })
  page.setDefaultTimeout(20000)
  const fail = reason => failures.add(`${width}px ${new URL(page.url()).pathname} ${reason}`)
  page.on('pageerror', error => fail(error.message))
  page.on('response', response => {
    if (response.status() >= 400) fail(`${response.status()} ${response.url()}`)
  })
  const routes = new Set([home.pathname])
  const targets = new Map()
  const links = new Set()
  for (const path of routes) {
    const first = path === home.pathname
    const slug = first ? 'home' : path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')
    await page.goto(new URL(path, home).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    if (first) {
      await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'opening').map(a => a.finished)))
      await page.screenshot({ path: `.review/hero-${width}.png` })
      for (const item of [page.locator('h1'), page.getByRole('link', { name: /view my work/i })]) {
        const box = await item.boundingBox()
        if (!box || box.y < 0 || box.y + box.height > height) fail(`${item} outside first screen`)
      }
      if (heroOnly) break
    }
    const report = await page.evaluate(async () => {
      const images = Array.from(document.images)
      for (const image of images) image.loading = 'eager'
      await Promise.allSettled(images.map(image => image.decode()))
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        broken: images.filter(image => !image.naturalWidth).map(image => image.src),
        ids: Array.from(document.querySelectorAll('[id]'), el => el.id),
        links: Array.from(document.links, el => el.href),
        h1: document.querySelectorAll('h1').length,
      }
    })
    if (report.h1 !== 1) fail(`found ${report.h1} h1 elements`)
    if (report.overflow > 0) fail(`horizontal overflow ${report.overflow}px`)
    for (const image of report.broken) fail(`image failed ${image}`)
    targets.set(path, report.ids)
    for (const href of report.links) {
      const url = new URL(href)
      if (url.origin !== home.origin || /\.[a-z0-9]+$/i.test(url.pathname)) continue
      routes.add(url.pathname)
      links.add(href)
    }
    await page.screenshot({ path: `.review/${slug}-${width}.png`, fullPage: true })
    await page.keyboard.press('Tab')
    const focus = await page.evaluate(() => {
      const el = document.activeElement
      const style = getComputedStyle(el)
      return el.matches(':focus-visible') && (parseFloat(style.outlineWidth) > 0 || style.boxShadow !== 'none')
    })
    if (!focus) fail('first Tab lacks visible focus')
    if (first) {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.reload()
      await page.evaluate(() => document.fonts.ready)
      const motion = await page.evaluate(() => ({
        smooth: getComputedStyle(document.documentElement).scrollBehavior === 'smooth',
        active: document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().duration > 10).length,
      }))
      if (motion.smooth || motion.active) fail(`reduced motion ${JSON.stringify(motion)}`)
      await page.getByRole('link', { name: /view my work/i }).click()
      await page.waitForURL(url => Boolean(url.hash))
      const top = await page.evaluate(() => document.getElementById(location.hash.slice(1))?.getBoundingClientRect().top)
      if (top == null || top < -1 || top >= height) fail('work link did not reach its target')
      await page.screenshot({ path: `.review/work-reduced-${width}.png` })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
  }
  for (const href of links) {
    const { pathname, hash } = new URL(href)
    if (hash && !targets.get(pathname)?.includes(decodeURIComponent(hash.slice(1)))) fail(`missing target ${href}`)
  }
  console.log(`${width}px checked ${[...routes].join(', ')} (${links.size} internal links)`)
  await page.close()
}

try {
  await Promise.all(sizes.slice(0, heroOnly ? 2 : 3).map(review))
} finally {
  await browser.close()
}
if (failures.size) {
  console.error([...failures].join('\n'))
  process.exitCode = 1
}
