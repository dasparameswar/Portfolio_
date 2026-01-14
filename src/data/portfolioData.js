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
    { name: "React Native", level: 90 },
    { name: "JavaScript (ES6+)", level: 95 },
    { name: "TypeScript", level: 80 },
    { name: "HTML5/CSS3", level: 95 },
    { name: "Tailwind CSS", level: 90 },
    { name: "Three.js", level: 75 },
  ],
  backend: [
    { name: "Node.js", level: 90 },
    { name: "REST APIs", level: 95 },
    { name: "Python", level: 75 },
    { name: "SQLite", level: 80 },
    { name: "Vector DBs (Pinecone)", level: 85 },
  ],
  mobile: [
    { name: "React Native", level: 90 },
    { name: "Kotlin", level: 80 },
    { name: "MediaPipe", level: 85 },
    { name: "Android Studio", level: 80 },
  ],
  aiml: [
    { name: "ChatGPT API", level: 90 },
    { name: "Perplexity API", level: 85 },
    { name: "TensorFlow.js", level: 70 },
    { name: "Machine Learning", level: 75 },
  ],
  devops: [
    { name: "Docker", level: 85 },
    { name: "CI/CD", level: 80 },
    { name: "Git/GitHub", level: 95 },
    { name: "Linux", level: 80 },
    { name: "Netlify", level: 90 },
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
    image: "/projects/ai-chat.png",
    color: "#6366f1",
  },
  {
    id: 2,
    title: "3D Avatar System",
    description: "Real-time 3D avatar with face/hand pose detection achieving 60fps performance.",
    tech: ["MediaPipe", "Kotlin", "React Native"],
    metrics: "60fps real-time processing",
    image: "/projects/avatar.png",
    color: "#8b5cf6",
  },
  {
    id: 3,
    title: "News Crawler",
    description: "Intelligent web scraper processing 1000+ articles daily with NLP-based categorization.",
    tech: ["Node.js", "Python", "SQLite"],
    metrics: "1000+ articles/day",
    image: "/projects/crawler.png",
    color: "#a855f7",
  },
  {
    id: 4,
    title: "SearXNG Search Engine",
    description: "Self-hosted privacy-focused search engine with Docker containerization.",
    tech: ["Docker", "React.js", "Privacy-Focused"],
    metrics: "Zero-tracking search",
    image: "/projects/search.png",
    color: "#ec4899",
  },
  {
    id: 5,
    title: "E-Commerce Platform",
    description: "Restaurant ordering platform with real-time tracking and payment integration.",
    tech: ["React.js", "Node.js", "Stripe", "Tailwind"],
    metrics: "2-second page load",
    image: "/projects/ecommerce.png",
    color: "#f59e0b",
  },
  {
    id: 6,
    title: "Mobile Apps Suite",
    description: "Logistic tracking and fuel management apps with real-time GPS integration.",
    tech: ["React Native", "Kotlin", "GPS"],
    metrics: "500K+ downloads",
    image: "/projects/mobile.png",
    color: "#10b981",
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
