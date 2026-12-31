/*
 * What you read inside each screen. Kai, Aurora and Wanderly were written from the projects' own
 * source and tests, read on 30 December 2026. Where there is no result to report, the page says so.
 * Cohors Legion and CareerOS belong to other companies, so they say only what is public already.
 *
 * `lead` and `shot` are the props of <Shot>: a picture's name in data/images.json, the capture to
 * use in narrow windows, and what the picture shows for someone who can't see it.
 */
export const cases = [
  {
    slug: 'kai',
    name: 'Kai',
    line: 'An assistant for any website that only says what it can trace.',
    description:
      'How Parameswar Das built Kai: an AI assistant that reads a website, answers its visitors in their own language, and throws away any reply it can’t trace to a fact.',
    glance: [
      { label: 'Where it stands', text: 'Live, and free to try' },
      { label: 'My part', text: 'All of it' },
      { label: 'Made with', text: 'TypeScript, Cloudflare Workers, D1, Hono, React' },
      { label: 'Checked by', text: '641 automated tests' },
    ],
    links: [{ text: 'Try it on your own website', href: 'https://kairosleadss.com/' }],
    problem: [
      'A small business writes its website once, in one language. The people who visit write in many, at any hour, and nobody is there to answer.',
      'An AI chat looks like the obvious fix until it invents a price, an opening hour or a refund policy. For a business, a confident wrong answer is worse than no answer.',
    ],
    constraints: [
      'Nobody helps you set it up. A stranger has to get from typing an address to talking to a working assistant without me.',
      'The AI models are small. They can be slow, and they make mistakes, so the code around them has to catch both.',
      'It lives on other people’s pages. Their styles can’t break it, and it can’t break them.',
    ],
    decisions: [
      {
        title: 'Read like a polite visitor',
        does: 'Kai reads the front page and up to four more, choosing the ones people ask about: prices, hours, contact.',
        built: 'If the site’s robots.txt says no, it doesn’t read. Pages are capped in size, and the request says who is asking. The list of words it looks for covers many languages, so “Preise” and “कीमत” count as prices.',
      },
      {
        title: 'Keep facts, not pages',
        does: 'What it read becomes a short list of plain facts, in the website’s own language. The owner can see and correct every one.',
        built: 'An AI model writes the list, but code checks it. A fact that contains a number the page doesn’t is dropped before it’s saved.',
      },
      {
        title: 'Check every reply before it’s seen',
        does: 'Kai doesn’t invent a price, a link or an address, and it never claims to be a person.',
        built: 'Each number, link and email in a reply must be in the facts or in the visitor’s own words. “1.250,00 €”, “1 250”, “१२५०” and “١٢٥٠” are read as one number, and 6 pm matches 18:00. A reply that fails is replaced by “I’m not sure about that”.',
        shot: {
          name: 'kai-letter',
          narrow: 'kai-letter-phone',
          alt: 'KAIROS’s page says: when Kai doesn’t know, you get a letter. Beside it is an example with airmail stripes, in which Joana Reis asks Hotel Alfama whether two rooms can be next to each other.',
        },
        caption: 'What happens instead of a guess. The letter is KAIROS’s own example.',
      },
      {
        title: 'Don’t make anyone wait',
        does: 'If the first AI model is slow, you don’t sit and watch it think. If all of them fail, you can still leave a message.',
        built: 'After 4.5 seconds a second request starts beside the first, by a different route, and the first good answer wins.',
      },
      {
        title: 'Be a good guest on the page',
        does: 'The chat window takes the colour of the website it’s on. It speaks eleven languages, and reads right to left in Arabic.',
        built: 'One script, 8.5 KB compressed, with no framework. It runs inside a Shadow DOM, so styles can’t leak in or out.',
      },
    ],
    now: [
      'Kai opened to every website on 29 December 2026, and its front page is in seven languages. A WordPress plugin is waiting for review.',
      'It’s too new for numbers worth quoting, so I’m not quoting any.',
    ],
  },
  {
    slug: 'aurora',
    name: 'Aurora',
    line: 'One address for eleven AI providers, and you can see which one answered.',
    description:
      'How Parameswar Das built Aurora: a private gateway that picks an AI provider for each question, shows the choice before you send it, and moves on when one fails.',
    glance: [
      { label: 'Where it stands', text: 'Private, and the engine behind Kai' },
      { label: 'My part', text: 'All of it' },
      { label: 'Made with', text: 'TypeScript, Cloudflare Workers, D1, Hono, React' },
      { label: 'Checked by', text: '1,127 automated tests' },
    ],
    links: [{ text: 'The sign-in page', href: 'https://aurora.kairosleadss.com/' }],
    problem: [
      'Getting access to an AI model is easy. Relying on one isn’t. Limits are small and change without notice: in one day of building this, four providers turned out to have ended their free tier, or never to have had one.',
      'So Aurora doesn’t rely on one. It has a single, testable aim: I should never see a rate-limit error.',
    ],
    constraints: [
      'Every provider is different. Some are fast, some can see images, some can use tools, and each counts its limits its own way.',
      'It has to be reachable from any device, by one person, and closed to everybody else.',
      'When something fails, I want to see what happened, not a spinner.',
    ],
    decisions: [
      {
        title: 'Route by job, not by model',
        does: 'You ask a question. Aurora works out what kind of job it is: a quick edit, a long debugging session, a picture to read.',
        built: 'There are nine roles, and each has its own ordered chain of providers. Quick jobs have a chain to themselves, so they can’t use up the room the hard ones need.',
      },
      {
        title: 'Decide where you can see it',
        does: 'While you type, the box already names the role that will answer.',
        built: 'The decision is word matching and a size check, with no AI call, so it runs in the browser on every keystroke. The server uses the same list, generated from one file, so the two can’t disagree.',
        shot: {
          name: 'aurora-role',
          narrow: 'aurora-role-phone',
          alt: 'Aurora’s message box. It holds the question “Why does this React effect run twice?” and a button under it already reads “Reason”.',
        },
        caption: 'The question starts with “why”, so the box has already picked Reason.',
      },
      {
        title: 'Move on quietly',
        does: 'If a provider fails, the next one is asked and you get your answer.',
        built: 'An error, a long silence and an empty reply all count as failing. Providers that fail are rested for a while, so the next question doesn’t trip over them.',
      },
      {
        title: 'Keep the receipts',
        does: 'The dashboard shows every request: who answered, who was tried first, and how long it took.',
        built: 'Each attempt is written to a D1 database and counted against that provider’s own limits. “cloudflare after gemini (503 ×3), 4 hops” means three failures you never noticed.',
        shot: {
          name: 'aurora-log',
          narrow: 'aurora-log-phone',
          alt: 'Aurora’s request log. One row reads: Chat, cloudflare after gemini (503 times 3), 4 hops, OK, 640 milliseconds. Another shows a request that failed after two providers.',
        },
        caption: 'The request log, with sample data.',
      },
      {
        title: 'Stop means stop',
        does: 'Press stop, and the work really ends.',
        built: 'The browser’s cancel signal travels through the gateway to the provider, so nothing is spent on an answer nobody will read.',
      },
    ],
    now: ['Aurora answers for Kai and is my own AI workspace. It isn’t open to the public, so there’s nothing to sign up for.'],
  },
  {
    slug: 'wanderly',
    name: 'Wanderly',
    line: 'A travel site whose planner explains every rupee.',
    description:
      'How Parameswar Das built Wanderly: a travel company’s site with a trip planner that prices a holiday from plain rules and shows the sum behind every line.',
    glance: [
      { label: 'Where it stands', text: 'Live, as a demo' },
      { label: 'My part', text: 'Design and code' },
      { label: 'Made with', text: 'Next.js, React, TypeScript, Tailwind CSS' },
      { label: 'Runs on', text: 'Static files, no server' },
    ],
    links: [{ text: 'Plan a trip', href: 'https://wanderly-travel-das.netlify.app/planner' }],
    problem: [
      'Before anyone talks to a travel agent, they want to know two things: what would we do each day, and what would it cost?',
      'Wanderly answers both in about a minute, without a sign-up, and lets you argue with the answer.',
    ],
    constraints: [
      'No server. The whole site is exported as static files, so the planner has to work in the browser.',
      'Prices start in rupees, but visitors think in dollars, euros, pounds or dirhams.',
      'A budget is only useful if you can question it.',
    ],
    lead: {
      name: 'wanderly-plan',
      narrow: 'wanderly-plan-phone',
      corners: ['3.7% / 5.6%', '6.9% / 5.5%'],
      alt: 'A plan for five days in Ladakh for two adults: estimated total ₹1,05,600, or ₹52,800 per person.',
    },
    leadCaption: 'Five choices in, a five-day plan out.',
    decisions: [
      {
        title: 'Plain rules instead of AI',
        does: 'Ask for the same trip twice and you get the same plan twice.',
        built: 'The planner is one pure function: place, days, people, style and interests go in, a plan comes out. Nothing is random and nothing is fetched, which also makes it simple to test.',
      },
      {
        title: 'A sum behind every line',
        does: 'The budget doesn’t say “food: ₹24,000” and leave it there. It says “2 adults × 5 days”.',
        built: 'Every line comes back from the planner with the note that explains it, so the figure and the reason can’t drift apart. Children count as 60% of an adult and share their parents’ room.',
        shot: {
          name: 'wanderly-budget',
          narrow: 'wanderly-budget-phone',
          corners: ['3.7% / 4.9%', '6.9% / 3.3%'],
          alt: 'Wanderly’s budget for Ladakh. Stay ₹36,000, 1 room for 4 nights. Food ₹24,000, 2 adults for 5 days. Local transport ₹15,000. Activities ₹21,000. Buffer ₹9,600, 10% for tips, shopping and surprises.',
        },
        caption: 'Each figure carries its own explanation.',
      },
      {
        title: 'Days with a source',
        does: 'Each day in the plan says which of the site’s own trips it was taken from.',
        built: 'Days are filled from the packages for that place, the ones that match your interests first, with room left for arriving and leaving.',
        shot: {
          name: 'wanderly-days',
          narrow: 'wanderly-days-phone',
          corners: ['3.7% / 3.4%', '6.9% / 2.9%'],
          alt: 'A day-by-day itinerary for Ladakh. Day 2 is Leh local sightseeing, day 3 Sham Valley and day 4 Leh to Nubra, each marked: from Ladakh Highlights, Leh to Pangong.',
        },
        caption: 'The itinerary names where each day came from.',
      },
      {
        title: 'Money the way people write it',
        does: 'Switch currency and prices still look like prices: $1,560, not $1,557.',
        built: 'Everything is stored in rupees. Each currency has its own rounding step, applied once, on the way to the screen.',
      },
    ],
    now: ['Wanderly is a working demo made to show travel companies. The planner and its sums are real. The company, its reviews and its ratings are sample content.'],
  },
  {
    slug: 'cohors-legion',
    name: 'Cohors Legion',
    line: 'Technology hiring where every match shows its proof.',
    description: 'Cohors Legion, a staffing platform for technology hiring, designed and built by Parameswar Das: every match shows the written evidence behind it.',
    glance: [
      { label: 'Where it stands', text: 'Live, in early access' },
      { label: 'My part', text: 'Design, front end, API and deployment' },
      { label: 'Made with', text: 'Next.js, NestJS, TypeScript, PostgreSQL, Prisma, Docker' },
    ],
    links: [{ text: 'Visit Cohors Legion', href: 'https://cohors.hctpl.net/' }],
    about: [
      'A staffing platform for technology hiring. When it says someone knows React, it shows the sentence that says so.',
      'Matching reads written evidence only. A skill nobody wrote about is “not shown”, never a guess, and people make every decision.',
    ],
    lead: {
      name: 'cohors-proof',
      narrow: 'cohors-proof-phone',
      corners: ['1.7% / 3.8%', '5.7% / 2.1%'],
      alt: 'A requirement asks for React, Next.js, Docker and Kubernetes. Three are marked evidenced and Kubernetes is marked not shown. Beside it, on a fictional engineer’s profile, one sentence is highlighted: Built a retail storefront in React and TypeScript.',
    },
    leadCaption: 'From the live site. The engineer is fictional, and the site says so.',
  },
  {
    slug: 'careeros',
    name: 'CareerOS',
    line: 'One sign-in, eight portals.',
    description: 'CareerOS, one sign-in for everyone around a learner at Opulent Vidya, designed and built by Parameswar Das: eight portals on one app and one private API.',
    glance: [
      { label: 'Where it stands', text: 'Live, behind a sign-in' },
      { label: 'My part', text: 'Design, front end, API and deployment' },
      { label: 'Made with', text: 'Next.js, NestJS, TypeScript, PostgreSQL' },
    ],
    links: [{ text: 'See the sign-in', href: 'https://career.opulentvidya.com/' }],
    about: [
      'Everyone around a learner at Opulent Vidya signs in at the same door, and lands in the portal made for their role.',
      'All eight portals share one Next.js app and one private NestJS API. Every request checks the role and the record, so asking for someone else’s record gets “not found”.',
    ],
    portals: ['Student', 'Parent', 'Trainer', 'Hiring', 'Study Abroad', 'University', 'Corporate Training', 'Admin'],
  },
];

export const caseBySlug = Object.fromEntries(cases.map((c) => [c.slug, c]));
