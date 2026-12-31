/*
 * Who the site is about: contact details, record and prices.
 * Every fact here comes from the résumé (public/resume.pdf) or from the earlier site.
 */
export const person = {
  name: 'Parameswar Das',
  role: 'Full-stack developer',
  location: 'Hyderabad, India',
  email: 'pdas87683@gmail.com',
  phone: '+91 7855940750',
  github: 'https://github.com/dasparameswar',
  linkedin: 'https://linkedin.com/in/dasparameswar',
  resume: '/resume.pdf',
  languages: ['Odia', 'Hindi', 'English'],
  hoursPerWeek: '10 to 20 hours a week',
};

/* What to call each contact link, and where it goes. */
export const channels = [
  { label: 'Phone', text: '+91 78559 40750', href: 'tel:+917855940750' },
  { label: 'LinkedIn', text: 'linkedin.com/in/dasparameswar', href: person.linkedin },
  { label: 'GitHub', text: 'github.com/dasparameswar', href: person.github },
  { label: 'Résumé', text: 'resume.pdf', href: person.resume },
];

/* Newest first. `facts` is the résumé's own list for that job, in plain words. */
export const jobs = [
  {
    company: 'Tiqo Technology',
    role: 'Full-stack developer',
    period: 'Now',
    facts: [
      'More than six web apps in React and Node.js, with page loads cut by 40%.',
      'A 3D avatar for Android that follows a face and hands at 60 frames a second.',
      'Three Android apps on Google Play, rated 4.5 stars and up.',
      'Vector-database memory (Pinecone, Chroma) for an AI chat with more than 500 daily users, at 35% lower API cost.',
      'Docker and CI/CD that halved the time a deploy takes.',
    ],
  },
  {
    company: 'Curamatrix Healthcare',
    role: 'React developer',
    period: 'One year',
    facts: [
      'Healthcare web apps used by more than 10,000 people a month.',
      'A shared component library that cut development time by 30%.',
      'Bundles made 25% smaller by splitting code and loading it late.',
    ],
  },
  {
    company: 'CIYA Technology',
    role: 'React Native developer',
    period: 'One year',
    facts: [
      'Four iOS and Android apps with more than 500,000 downloads between them.',
      'Logistics and fuel tracking with live GPS that keeps working offline.',
      '95% of the code shared between the two platforms.',
    ],
  },
];

export const education = {
  degree: 'B.Tech in Computer Science',
  school: 'International School of Business & Media (ISBM), Pune',
  period: 'May 2019 to June 2023',
  grade: '8.94 out of 10',
  coursework: [
    'Data Structures',
    'Web Development',
    'Mobile Application Development',
    'Database Management',
    'Advanced JavaScript',
    'System Design',
  ],
};

export const certificates = [
  { name: 'Cybersecurity Awareness Program', when: 'January 2023' },
  { name: 'CI/CD and DevOps Fundamentals', when: 'January 2023' },
  { name: 'Machine Learning Using Python, ISBM College', when: 'October 2022' },
  { name: 'AI, ML and Big Data, Pune Institute of Computer Technology', when: '2021' },
];

/* What he can do (black) and where to check it (blue). `to` points at the project on this site. */
export const abilities = [
  {
    can: 'Interfaces',
    with: 'React, Next.js, TypeScript, Svelte, Tailwind CSS',
    proof: 'Kai’s chat window and website, Aurora’s workspace, and the eight portals of CareerOS.',
  },
  {
    can: 'Back ends and data',
    with: 'Node.js, NestJS, Cloudflare Workers, PostgreSQL with Prisma, D1, SQLite, Python',
    proof: 'Aurora’s gateway, CareerOS’s API and the news crawler.',
  },
  {
    can: 'AI you can check',
    with: 'OpenAI, Gemini and Perplexity APIs, Pinecone, Chroma, TensorFlow.js',
    proof: 'Kai’s rule that every number has to be traced, and a companion chat that remembers.',
  },
  {
    can: 'Phones',
    with: 'React Native, Expo, Kotlin, MediaPipe',
    proof: 'Four logistics and fuel apps, and a 3D avatar worked out on the phone itself.',
  },
  {
    can: '3D, maps and desktop',
    with: 'Three.js, MapLibre GL, Electron, Eclipse Theia, Monaco, PySide6, MQTT',
    proof: 'AI Décor’s walkable venue in the open. The mapping, IDE and automation work is confidential.',
  },
  {
    can: 'Keeping it running',
    with: 'Docker, GitHub Actions, nginx, Caddy, Linux, PM2, Stalwart mail',
    proof: 'Mail for four brands on one server, with deploys that check themselves and roll back.',
  },
];

/* The estimator. Everything is worked out from baseINR, the hourly rate. */
export const pricing = {
  baseINR: 2000,
  usdPerINR: 1 / 88,
  hoursPerWeek: 15,
  types: [
    { id: 'web', label: 'Web application', hours: 120, note: 'React and Node, sign-in, database, deploy' },
    { id: 'mobile', label: 'Mobile app', hours: 160, note: 'React Native, iOS and Android, store release' },
    { id: 'ai', label: 'AI feature', hours: 90, note: 'Vector database, model wiring, cost tuning' },
    { id: 'perf', label: 'Performance audit', hours: 30, note: 'Profiling, bundle work, measurable targets' },
    { id: 'site', label: 'Marketing site', hours: 45, note: 'Design, CMS, SEO, analytics' },
  ],
  scopes: [
    { id: 's', label: 'Small', mult: 0.6, note: 'One core flow' },
    { id: 'm', label: 'Medium', mult: 1, note: 'Several flows, real data' },
    { id: 'l', label: 'Large', mult: 1.7, note: 'Many roles, integrations' },
  ],
  extras: [
    { id: 'design', label: 'UI design from scratch', hours: 30 },
    { id: 'cicd', label: 'Docker and CI/CD', hours: 14 },
    { id: 'tests', label: 'Test suite', hours: 22 },
    { id: 'admin', label: 'Admin dashboard', hours: 34 },
    { id: 'support', label: 'One month of support', hours: 16 },
  ],
  rush: { mult: 1.25, label: 'In a hurry' },
};

/* When a call is possible, in India's time. `hours` is keyed by weekday (0 is Sunday). */
export const calls = {
  summary: 'Monday to Friday 19:00 to 22:00, Saturday 10:00 to 14:00, India time',
  hours: { 1: [19, 20, 21], 2: [19, 20, 21], 3: [19, 20, 21], 4: [19, 20, 21], 5: [19, 20, 21], 6: [10, 11, 12, 13] },
  lengths: [
    { minutes: 15, note: 'To say hello' },
    { minutes: 30, note: 'To talk through a project' },
    { minutes: 45, note: 'For the technical details' },
  ],
};
