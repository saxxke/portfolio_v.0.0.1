export interface Project {
  slug: string
  name: string
  status: string
  summary: string
  sections: [string, string][]
  captures?: { src: string; alt: string; width: number; height: number }[]
}

export const projects: Project[] = [
  {
    name: 'CivicLens AI',
    slug: 'civiclens-ai',
    status: 'Android & web · Prototype',
    summary: 'A resident reports a civic issue from an Android phone. An officer reviews the same report on a dashboard.',
    sections: [
      ['The problem', 'Spotting a problem on your street is easy. Getting it in front of the person who can review it is the harder part. I built CivicLens AI around that handoff.'],
      ['Two views of one report', 'Consider a pothole on the way to college. A resident submits a report from the street. On the other side, an officer opens the dashboard to review what the resident reported.'],
      ['Technical approach', 'I used React Native with Expo for the Android app and FastAPI for the backend. The app focuses on submitting a report, while the dashboard gives officers a separate place to review it.'],
      ['Current state', 'CivicLens AI is a prototype. The next question I’d explore is how to handle two reports of the same pothole without losing details from either resident.']
    ]
  },
  {
    name: 'PantryChef',
    slug: 'pantrychef',
    status: 'GDG BPPIMT hackathon winner',
    summary: 'I worked on PantryChef for the GDG hackathon at B.P. Poddar Institute of Management and Technology in Kolkata.',
    sections: []
  },
  {
    name: 'DevPulse',
    slug: 'devpulse',
    status: 'Prototype',
    summary: 'A developer profile as a starting point for deciding what to learn next.',
    sections: [
      ['The problem', 'A developer profile shows what someone has worked on. It can be harder to see where that experience might lead.'],
      ['Growth and discovery', 'I designed the DevPulse prototype around two questions. What does my profile say about me as a developer? Which paths could I explore from here?'],
      ['An example', 'Imagine a developer who has built several web apps and wants to branch out. They might build on their interface work by exploring mobile development, or go deeper into the APIs behind those apps. That choice is the kind of decision DevPulse is meant to support.']
    ]
  },
  {
    name: 'CNA-SYSTEM',
    slug: 'cna-system',
    status: 'Team project',
    summary: 'Graph-based network analysis with a focus on the relationships between nodes.',
    sections: [
      ['The approach', 'Our team used a graph to represent a network. Each node represents an entity, and an edge represents a connection between two entities.'],
      ['Why a graph?', 'Think of two groups connected through a single node. Looking at each group separately can hide the importance of that connection. A graph makes it possible to trace the paths between the groups and see where they meet.']
    ]
  }
]
