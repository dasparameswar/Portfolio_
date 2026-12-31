/*
 * The work. Kai, Aurora and Wanderly were checked against their own source on 30 December 2026.
 * Projects marked confidential say only what is written here: no client names, no code names,
 * no mechanisms.
 *
 * `screen` is the project's page on its big screen in the hall (public/world/pages/), and the
 * name of its place on the walk (design/world/paths.py). `side` is where the words stand.
 */
export const projects = [
  {
    slug: 'kai',
    screen: 'kai',
    side: 'left',
    name: 'Kai',
    short: 'Answers a website’s visitors in whatever language they write, and only says what it can trace. Live, and free to try.',
    screenAlt: 'KAIROS’s front page: “Let your website answer”, above an airmail envelope with a Kai stamp.',
    link: { text: 'Try it on your website', href: 'https://kairosleadss.com/' },
  },
  {
    slug: 'aurora',
    screen: 'aurora',
    side: 'right',
    name: 'Aurora',
    short: 'My own gateway to eleven AI providers. It sends each question to one that suits it, and moves on when one fails.',
    screenAlt: 'Aurora’s home screen in dark grey and orange: a greeting, a news brief and a box to ask anything.',
  },
  {
    slug: 'wanderly',
    screen: 'lake',
    side: 'left',
    name: 'Wanderly',
    short: 'A travel site whose planner drafts a trip day by day and can explain every rupee. A demo, designed and built by me.',
    screenAlt: 'Wanderly’s front page: “The world, thoughtfully travelled”, over white houses and a deep blue sea.',
    link: { text: 'Plan a trip', href: 'https://wanderly-travel-das.netlify.app/planner' },
  },
  {
    slug: 'cohors-legion',
    screen: 'cohors',
    side: 'right',
    name: 'Cohors Legion',
    short: 'Technology hiring by proof. When it says someone knows React, it shows the sentence that says so.',
    screenAlt: 'Cohors Legion’s front page: “Teams matched by proof”, in white and gold over an office tower at night.',
    link: { text: 'Visit Cohors Legion', href: 'https://cohors.hctpl.net/' },
  },
  {
    slug: 'careeros',
    screen: 'career',
    side: 'left',
    name: 'CareerOS',
    short: 'One sign-in for everyone around a learner at Opulent Vidya, and eight portals behind it.',
    screenAlt: 'CareerOS’s sign-in page in black and gold, beside graduates in their caps.',
    link: { text: 'See the sign-in', href: 'https://career.opulentvidya.com/' },
  },
];

/* Everything else, in three groups. */
export const more = [
  {
    title: 'Open to anyone',
    items: [
      { name: 'KAIROS Studio', does: 'A white-label build partner for agencies. Type your agency’s name into the headline and the page wears it.', built: 'Plain TypeScript, no framework', href: 'https://studio.kairosleadss.com/' },
      { name: 'KAIROS Websites', does: 'For clinics, salons and shops in India. Type your business name and see a sample site with it on.', built: 'React, prerendered', href: 'https://kairosleadss.com/websites' },
      { name: 'AI Décor', does: 'A pitch demo for wedding planners: a 3D venue to walk through, a seating plan and a PDF proposal. The AI rendering in it is simulated.', built: 'Three.js and plain JavaScript', href: 'https://aidecorauto.netlify.app/' },
      { name: 'Amore Café', does: 'A demo site for a late-night Italian kitchen, with menu, gallery and reservations pages.', built: 'HTML, CSS and JavaScript', href: 'https://amore-cafe-demo.netlify.app/' },
      { name: 'H Group', does: 'A profile site that introduces a group of companies and the people who lead it.', built: 'Astro', href: 'https://hgroup-profile.netlify.app/' },
    ],
  },
  {
    title: 'Built for others, not public',
    items: [
      { name: 'Logistics and fuel apps', does: 'Four apps for iOS and Android that follow vehicles live and keep working offline. More than 500,000 downloads.', built: 'React Native, Kotlin, GPS' },
      { name: '3D avatar', does: 'A character that copies your face and hands at 60 frames a second, worked out on the phone itself.', built: 'MediaPipe, Kotlin, React Native' },
      { name: 'AI companion chat', does: 'A chat that remembers what you told it. More than 500 people a day, at 35% lower API cost.', built: 'React, Node.js, Pinecone, Chroma' },
      { name: 'News crawler', does: 'Collects and sorts more than 1,000 articles a day, with 70% of the noise filtered out.', built: 'Node.js, Python, SQLite' },
      { name: 'Private search engine', does: 'Search that keeps no profile of the person searching, with its own dashboard.', built: 'SearXNG, Docker, React' },
      { name: 'Mail for four brands', does: 'One mail server behind four branded webmail sites. Deploys make a backup, check themselves and can roll back.', built: 'Stalwart, Docker, nginx' },
      { name: 'Restaurant ordering', does: 'Ordering with live order tracking, card payments and push notifications. Pages load in two seconds.', built: 'React, Node.js, Stripe' },
    ],
  },
  {
    title: 'Confidential, so this is as much as I can say',
    items: [
      { name: '3D mapping', does: 'Terrain and contour lines, drawn in 3D in the browser.', built: 'MapLibre GL, PMTiles, Svelte, Three.js' },
      { name: 'Browser and desktop IDE', does: 'A code editor with terminal, files and source control that runs on the web and as a desktop app.', built: 'Eclipse Theia, Monaco, Electron, Lerna' },
      { name: 'Desktop automation', does: 'Desktop apps with live device readings, built-in Git and signed updates.', built: 'Electron, Python, PySide6, MQTT' },
    ],
  },
];
