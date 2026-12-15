export const personalInfo = {
  name: "Parameswar Das",
  title: "Full-Stack Developer",
  subtitle: "React.js | React Native | Node.js | AI/ML Integration",
  location: "Hyderabad, India",
  email: "pdas87683@gmail.com",
  phone: "+91 7855940750",
  github: "https://github.com/dasparameswar",
  linkedin: "https://linkedin.com/in/parameswardas",
  bio: "Innovative Full-Stack Developer with 3+ years of production experience building scalable web and Android applications. Expert in React.js, React Native, Node.js, and emerging AI technologies.",
};

export const stats = [
  { value: "3+", label: "Years Experience", icon: "clock" },
  { value: "500K+", label: "App Downloads", icon: "download" },
  { value: "40%", label: "Faster Load Times", icon: "zap" },
  { value: "10K+", label: "Monthly Users", icon: "users" },
];

export const skills = {
  frontend: [
    { name: "React.js", level: 95 },
    { name: "TypeScript", level: 88 },
    { name: "React Native / Expo", level: 90 },
    { name: "Svelte", level: 80 },
    { name: "Three.js / R3F", level: 82 },
    { name: "MapLibre GL", level: 82 },
    { name: "Tailwind CSS", level: 90 },
  ],
  backend: [
    { name: "Node.js", level: 92 },
    { name: "REST / JMAP APIs", level: 92 },
    { name: "Python (PySide6)", level: 82 },
    { name: "PostgreSQL / SQLite", level: 85 },
    { name: "Vector DBs (Pinecone)", level: 85 },
    { name: "MQTT / Real-Time", level: 80 },
  ],
  mobile: [
    { name: "Electron / Desktop", level: 88 },
    { name: "Eclipse Theia / Monaco", level: 82 },
    { name: "Kotlin", level: 80 },
    { name: "MediaPipe Vision", level: 85 },
  ],
  aiml: [
    { name: "OpenAI / Gemini APIs", level: 90 },
    { name: "Perplexity API", level: 85 },
    { name: "TensorFlow.js", level: 72 },
    { name: "Machine Learning", level: 75 },
  ],
  devops: [
    { name: "Docker & Compose", level: 90 },
    { name: "GitHub Actions CI/CD", level: 88 },
    { name: "nginx / Caddy", level: 85 },
    { name: "Linux / PM2", level: 85 },
    { name: "Git / Monorepos", level: 95 },
  ],
};

export const experience = [
  {
    id: 1,
    role: "Full-Stack Developer",
    company: "Tiqo Technology",
    period: "Current",
    type: "current",
    highlights: [
      "Built 6+ full-stack web applications using React.js + Node.js",
      "Engineered 3D Avatar System with MediaPipe achieving 60fps",
      "Developed 3 production Android apps with 4.5+ star ratings",
      "Architected vector database pipelines for AI context memory",
      "Created AI-powered web app serving 500+ daily users",
    ],
  },
  {
    id: 2,
    role: "React.js Developer",
    company: "Curamatrix Healthcare",
    period: "1 Year",
    type: "past",
    highlights: [
      "Developed healthcare web applications serving 10,000+ monthly users",
      "Implemented reusable component library reducing dev time by 30%",
      "Optimized rendering performance, reducing bundle size by 25%",
    ],
  },
  {
    id: 3,
    role: "React Native Developer",
    company: "CIYA Technology",
    period: "1 Year",
    type: "past",
    highlights: [
      "Shipped 4 iOS/Android applications with 500K+ combined downloads",
      "Built logistic tracking and fuel management apps",
      "Achieved 95% code reusability across platforms",
    ],
  },
];

export const projects = [
  {
    id: 1,
    title: "AI Companion Chat",
    description: "Full-stack application combining ChatGPT and Perplexity AI with context memory using vector databases.",
    tech: ["React.js", "Node.js", "Vector DB", "ChatGPT API"],
    metrics: "500+ daily active users",
    color: "#6366f1",
  },
  {
    id: 2,
    title: "3D Avatar System",
    description: "Real-time 3D avatar with face/hand pose detection achieving 60fps performance.",
    tech: ["MediaPipe", "Kotlin", "React Native"],
    metrics: "60fps real-time processing",
    color: "#8b5cf6",
  },
  {
    id: 3,
    title: "News Crawler",
    description: "Intelligent web scraper processing 1000+ articles daily with NLP-based categorization.",
    tech: ["Node.js", "Python", "SQLite"],
    metrics: "1000+ articles/day",
    color: "#a855f7",
  },
  {
    id: 4,
    title: "SearXNG Search Engine",
    description: "Self-hosted privacy-focused search engine with Docker containerization.",
    tech: ["Docker", "React.js", "Privacy-Focused"],
    metrics: "Zero-tracking search",
    color: "#ec4899",
  },
  {
    id: 5,
    title: "E-Commerce Platform",
    description: "Restaurant ordering platform with real-time tracking and payment integration.",
    tech: ["React.js", "Node.js", "Stripe", "Tailwind"],
    metrics: "2-second page load",
    color: "#f59e0b",
  },
  {
    id: 6,
    title: "Mobile Apps Suite",
    description: "Logistic tracking and fuel management apps with real-time GPS integration.",
    tech: ["React Native", "Kotlin", "GPS"],
    metrics: "500K+ downloads",
    color: "#10b981",
  },
  {
    id: 7,
    title: "Browser & Desktop IDE",
    description: "Modular browser and Electron IDE workspaces built on Eclipse Theia and Monaco Editor with terminal and SCM extensions.",
    tech: ["Eclipse Theia", "Monaco", "Electron", "Lerna"],
    metrics: "Confidential / Architecture",
    color: "#0ea5e9",
  },
  {
    id: 8,
    title: "3D Geospatial Mapping",
    description: "Vector-tile mapping engine with 3D terrain contours and hardware-accelerated WebGL layers.",
    tech: ["MapLibre GL", "PMTiles", "Svelte", "Three.js"],
    metrics: "Confidential / WebGL",
    color: "#14b8a6",
  },
  {
    id: 9,
    title: "Desktop Automation & Telemetry",
    description: "Cross-platform Electron and Python/Qt desktop applications with auto-updates, embedded Git, and real-time MQTT.",
    tech: ["Electron", "Python", "PySide6", "MQTT"],
    metrics: "Confidential / Desktop",
    color: "#f97316",
  },
  {
    id: 10,
    title: "Multi-Brand Mail Platform",
    description: "Self-hosted multi-domain JMAP/IMAP/SMTP infrastructure with branded webmail portals, automated backups, and CI/CD rollback.",
    tech: ["Docker", "Stalwart", "nginx", "GitHub Actions"],
    metrics: "4 Branded Portals",
    color: "#3b82f6",
  },
];

export const education = {
  degree: "B.Tech. Computer Science",
  institution: "International School of Business & Media (ISBM), Pune",
  period: "May 2019 – June 2023",
  cgpa: "8.94/10.0",
  coursework: [
    "Data Structures",
    "Web Development",
    "Mobile Application Development",
    "Database Management",
    "Advanced JavaScript",
    "System Design",
  ],
};

export const certifications = [
  "Machine Learning Using Python – ISBM College (October 2022)",
  "AI, ML, Big Data – Pune Institute of Computer Technology (2021)",
  "CI/CD & DevOps Fundamentals (January 2023)",
  "Cybersecurity Awareness Program (January 2023)",
];

/* ── Estimator configuration ──────────────────────────────────────────────
   PLACEHOLDER RATES — edit these to whatever you actually charge.
   baseINR is your hourly rate in rupees; the estimator derives everything
   from it, so changing this one number reprices the whole calculator.     */
export const pricing = {
  baseINR: 2000,
  usdPerINR: 1 / 88,

  types: [
    { id: 'web',   label: 'Web application',    hours: 120, note: 'React + Node, auth, database, deploy' },
    { id: 'mobile',label: 'Mobile app',         hours: 160, note: 'React Native, iOS + Android, store release' },
    { id: 'ai',    label: 'AI feature / RAG',   hours: 90,  note: 'Vector DB, model wiring, prompt + cost tuning' },
    { id: 'perf',  label: 'Performance audit',  hours: 30,  note: 'Profiling, bundle work, measurable targets' },
    { id: 'site',  label: 'Marketing site',     hours: 45,  note: 'Design build, CMS, SEO, analytics' },
  ],

  scopes: [
    { id: 's', label: 'Small',  mult: 0.6, note: 'One core flow' },
    { id: 'm', label: 'Medium', mult: 1.0, note: 'Several flows, real data' },
    { id: 'l', label: 'Large',  mult: 1.7, note: 'Multi-role, integrations' },
  ],

  extras: [
    { id: 'design',  label: 'UI design from scratch', hours: 30 },
    { id: 'cicd',    label: 'Docker + CI/CD setup',   hours: 14 },
    { id: 'tests',   label: 'Test suite',             hours: 22 },
    { id: 'admin',   label: 'Admin dashboard',        hours: 34 },
    { id: 'support', label: '1 month support',        hours: 16 },
  ],

  rush: { mult: 1.25, label: 'Rush (compressed timeline)' },
  hoursPerWeek: 15,
};
