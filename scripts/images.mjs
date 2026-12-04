import sharp from 'sharp';
const source = sharp('assets/kolkata.png');
for (const width of [960, 1672]) {
  await source.clone().resize(width).webp({ quality: 89 }).toFile(`public/kolkata-${width}.webp`);
}
await source.clone().resize(1200,630).jpeg({quality:86}).toFile('public/kolkata.jpg');
