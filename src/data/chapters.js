/**
 * The five acts of the story. One source for the 3D world (scene photo, tint,
 * hotspot), the chapter rail, the mobile dock and the scene-note dialog.
 *
 * hotspot.uv: where the marker sits on the scene photo (0..1, top-left
 * origin). Each is placed on a real object in the photo and on the side of
 * the frame that the act's content column leaves empty.
 */
export const CHAPTERS = [
  {
    id: 'act-1',
    num: '01',
    short: 'Origin',
    label: 'Roots in Odisha',
    img: '/scenes/act1-origin.jpg',
    tint: '#e8c476',
    hotspot: { uv: [0.66, 0.22] },
    noteTitle: 'Early curiosity, Odisha to code',
    noteBody:
      'Growing up speaking Odia, Hindi and English, and pulling apart how software works long before frameworks made sense.',
    noteLink: null,
  },
  {
    id: 'act-2',
    num: '02',
    short: 'Pune',
    label: 'B.Tech at ISBM Pune',
    img: '/scenes/act2-campus.jpg',
    tint: '#7dd3fc',
    hotspot: { uv: [0.24, 0.2] },
    noteTitle: 'ISBM Pune, B.Tech CS (2019–2023)',
    noteBody:
      '8.94/10.0 CGPA, PICT training in AI, ML and Big Data, Machine Learning with Python, CI/CD and DevOps, and cybersecurity.',
    noteLink: { label: 'Open résumé (PDF)', url: '/resume.pdf' },
  },
  {
    id: 'act-3',
    num: '03',
    short: 'Craft',
    label: 'Production at scale',
    img: '/scenes/act3-mobile.jpg',
    tint: '#34d399',
    hotspot: { uv: [0.78, 0.2] },
    noteTitle: '500K+ downloads, 10K+ monthly users, 60fps 3D',
    noteBody:
      'CIYA (500K+ downloads, 95% shared code), Curamatrix (10K+ monthly users, 25% smaller bundle), Tiqo (60fps MediaPipe avatars, RAG at 35% lower API cost), plus desktop IDEs, 3D mapping and mail infrastructure.',
    noteLink: null,
  },
  {
    id: 'act-4',
    num: '04',
    short: 'Live',
    label: 'Live products',
    img: '/scenes/act4-workstation.jpg',
    tint: '#7dd3fc',
    hotspot: { uv: [0.3, 0.12] },
    noteTitle: 'KAIROS, Aurora, Wanderly and AI Decor',
    noteBody:
      'Live platforms on Cloudflare Workers, D1 (APAC), Three.js and Netlify, built end to end under my own name.',
    noteLink: { label: 'Visit kairosleadss.com', url: 'https://kairosleadss.com' },
  },
  {
    id: 'act-5',
    num: '05',
    short: 'Hire',
    label: 'Studio and collaboration',
    img: '/scenes/act5-skyline.jpg',
    tint: '#e8c476',
    hotspot: { uv: [0.72, 0.18] },
    noteTitle: 'Available for select projects',
    noteBody:
      '10–20 hours a week of freelance and architecture consulting. Get a ballpark from the estimator, or book a 15-minute intro call.',
    noteLink: { label: 'Visit hgroup-profile.netlify.app', url: 'https://hgroup-profile.netlify.app/' },
  },
];
