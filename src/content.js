export const about = {
  greeting: "Hey, I’m Yash!",
  role: "Full-stack Developer",
  tagline: "I build scalable web apps, AI-powered systems, and SaaS platforms.",
  paragraphs: [
    "I’m Yash Nimse, a third-year Computer Engineering student at SIES GST and co-founder of DevAlly who enjoys turning ambitious ideas into real products. Whether it’s building scalable web applications, AI-powered systems, or SaaS platforms, I’m driven by the challenge of solving meaningful problems through technology.",
    "Over the past few years, I’ve worked with startups, clients, and my own products, gaining experience across full-stack development, AI, and product design. From hackathon-winning solutions to freelance projects, every experience has helped shape the way I think, build, and grow.",
    "For me, development isn’t just about writing code, it’s about creating experiences, designing systems that scale, and building products that people genuinely enjoy using.",
  ],
  stats: [
    ["5+", "Years experience"],
    ["25+", "Client projects"],
    ["5×", "Hackathon winner"],
  ],
  highlights: [
    {
      label: "Education",
      value:
        "B.E. Computer Engineering, SIES GST (2025–Present) · Diploma, Vidyalankar Polytechnic (2022–2025, Dept. Topper)",
    },
    {
      label: "Venture",
      value: "Co-founder at DevAlly (Mumbai / Remote)",
      url: "https://devally.in/",
    },
    {
      label: "Community",
      value:
        "GDG on Campus Organiser (SIES GST) · App Dev Head, VP Techshala · IEEE Bombay Section (SAAC)",
    },
  ],
};

export const skillCategories = [
  {
    id: "ALL",
    label: "All",
    description:
      "Complete technical architecture across frontend, backend, AI, databases, and tooling.",
  },
  {
    id: "Frontend",
    label: "Frontend",
    description:
      "Modern reactive user interfaces, design engineering, and cross-platform web/mobile applications.",
  },
  {
    id: "Backend",
    label: "Backend",
    description:
      "High-throughput server runtimes, RESTful/GraphQL APIs, ORMs, and scalable microservices.",
  },
  {
    id: "AI & Automations",
    label: "AI & Automations",
    description:
      "Autonomous cognitive agents, LLM pipelines, workflow orchestration, and generative AI systems.",
  },
  {
    id: "Databases",
    label: "Databases",
    description:
      "Relational modeling, NoSQL document stores, real-time synchronization, and graph traversal.",
  },
  {
    id: "Tools",
    label: "Tools",
    description:
      "Version control, automated CI/CD deployment pipelines, design systems, and rapid prototyping.",
  },
];

export const skills = [
  // Frontend
  {
    id: "nextjs",
    name: "Next.js",
    category: "Frontend",
    level: 95,
    description:
      "Enterprise web architecture, full-stack routing, server-side rendering, and high-performance production web applications.",
  },
  {
    id: "react",
    name: "React.js",
    category: "Frontend",
    level: 95,
    description:
      "Modern reactive user interfaces, component-driven architecture, state synchronization, and seamless client experiences.",
  },
  {
    id: "ts",
    name: "TypeScript",
    category: "Frontend",
    level: 90,
    description:
      "End-to-end type safety, robust software contracts, scalable codebase maintainability, and enterprise tooling.",
  },
  {
    id: "html",
    name: "HTML",
    category: "Frontend",
    level: 99,
    description:
      "Semantic web structure, accessibility compliance, SEO optimization, and modern web document standards.",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "Frontend",
    level: 95,
    description:
      "Utility-first styling systems, responsive layout engineering, design token integration, and rapid UI prototyping.",
  },
  {
    id: "js",
    name: "JavaScript",
    category: "Frontend",
    level: 95,
    description:
      "Core web scripting, asynchronous event-driven programming, functional paradigms, and browser engine optimization.",
  },
  {
    id: "wordpress",
    name: "WordPress",
    category: "Frontend",
    level: 99,
    description:
      "Custom theme architecture, CMS platform engineering, headless integrations, and scalable content systems.",
  },
  {
    id: "reactnative",
    name: "React Native",
    category: "Frontend",
    level: 88,
    description:
      "Cross-platform mobile application engineering, native API bridges, fluid touch interactions, and iOS/Android deployment.",
  },
  {
    id: "flutter",
    name: "Flutter",
    category: "Frontend",
    level: 75,
    description:
      "Multi-platform UI development, high-performance rendering engines, custom widget systems, and expressive mobile experiences.",
  },
  // Backend
  {
    id: "nodejs",
    name: "Node.js",
    category: "Backend",
    level: 90,
    description:
      "Scalable server-side runtimes, non-blocking I/O event loops, RESTful microservices, and high-throughput network applications.",
  },
  {
    id: "express",
    name: "Express.js",
    category: "Backend",
    level: 90,
    description:
      "Agile backend frameworks, API routing architectures, custom middleware pipelines, and secure HTTP service layers.",
  },
  {
    id: "fastapi",
    name: "FastAPI",
    category: "Backend",
    level: 85,
    description:
      "High-performance asynchronous Python backends, automated OpenAPI documentation, robust validation, and rapid API delivery.",
  },
  {
    id: "php",
    name: "PHP",
    category: "Backend",
    level: 85,
    description:
      "Dynamic server-side scripting, legacy web system architecture, backend integrations, and content platform development.",
  },
  {
    id: "prisma",
    name: "Prisma ORM",
    category: "Backend",
    level: 88,
    description:
      "Type-safe database access layers, automated schema migrations, intuitive relational modeling, and query optimization.",
  },
  {
    id: "drizzle",
    name: "Drizzle ORM",
    category: "Backend",
    level: 85,
    description:
      "Lightweight SQL-first database interaction, high-performance query execution, and serverless-ready schema engineering.",
  },
  // AI & Automations
  {
    id: "python",
    name: "Python",
    category: "AI & Automations",
    level: 90,
    description:
      "Core artificial intelligence engineering, data science pipelines, backend automation scripting, and algorithmic problem solving.",
  },
  {
    id: "langchain",
    name: "LangChain",
    category: "AI & Automations",
    level: 80,
    description:
      "Large language model application frameworks, context-aware retrieval pipelines, prompt engineering, and AI agent orchestration.",
  },
  {
    id: "langgraph",
    name: "LangGraph",
    category: "AI & Automations",
    level: 80,
    description:
      "Stateful multi-actor AI workflows, cyclical graph execution architectures, and autonomous cognitive agent systems.",
  },
  {
    id: "crewai",
    name: "CrewAI",
    category: "AI & Automations",
    level: 80,
    description:
      "Collaborative multi-agent intelligence, role-based task delegation, automated problem resolution, and AI swarm orchestration.",
  },
  {
    id: "n8n",
    name: "n8n",
    category: "AI & Automations",
    level: 95,
    description:
      "Advanced workflow automation engineering, enterprise API integrations, event-driven triggers, and low-code orchestration pipelines.",
  },
  // Databases
  {
    id: "sql",
    name: "SQL",
    category: "Databases",
    level: 92,
    description:
      "Relational database schema engineering, complex relational queries, data integrity enforcement, and transaction management.",
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "Databases",
    level: 92,
    description:
      "Advanced open-source relational database systems, high-concurrency indexing, JSONB data structures, and query optimization.",
  },
  {
    id: "firebase",
    name: "Firebase",
    category: "Databases",
    level: 95,
    description:
      "Real-time NoSQL data synchronization, serverless authentication pipelines, cloud functions, and rapid scalable backends.",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "Databases",
    level: 90,
    description:
      "Document-oriented NoSQL database architectures, flexible schema design, horizontal scaling, and high-volume data storage.",
  },
  {
    id: "neo4j",
    name: "Neo4j",
    category: "Databases",
    level: 90,
    description:
      "Graph database modeling, complex relationship traversal algorithms, Cypher query execution, and connected data intelligence.",
  },
  // Tools
  {
    id: "git",
    name: "Git",
    category: "Tools",
    level: 98,
    description:
      "Distributed version control, branching workflows, collaborative code history management, and safe release pipelines.",
  },
  {
    id: "github",
    name: "GitHub",
    category: "Tools",
    level: 98,
    description:
      "Enterprise code collaboration, CI/CD automated deployment workflows, pull request reviews, and repository governance.",
  },
  {
    id: "figma",
    name: "Figma",
    category: "Tools",
    level: 80,
    description:
      "UI/UX interface prototyping, design system token architecture, collaborative visual layouts, and developer handoff.",
  },
  {
    id: "canva",
    name: "Canva",
    category: "Tools",
    level: 90,
    description:
      "Rapid visual graphic production, brand asset generation, marketing collateral design, and intuitive digital layouts.",
  },
];

export const skillConnections = [
  ["nextjs", "react"],
  ["nextjs", "ts"],
  ["nextjs", "tailwind"],
  ["react", "js"],
  ["react", "reactnative"],
  ["react", "html"],
  ["html", "tailwind"],
  ["wordpress", "php"],
  ["reactnative", "flutter"],
  ["nodejs", "express"],
  ["nodejs", "ts"],
  ["nodejs", "prisma"],
  ["nodejs", "drizzle"],
  ["express", "mongodb"],
  ["fastapi", "python"],
  ["php", "sql"],
  ["python", "langchain"],
  ["python", "langgraph"],
  ["python", "crewai"],
  ["langchain", "langgraph"],
  ["langgraph", "crewai"],
  ["python", "n8n"],
  ["n8n", "nodejs"],
  ["sql", "postgresql"],
  ["prisma", "postgresql"],
  ["drizzle", "sql"],
  ["firebase", "nextjs"],
  ["mongodb", "express"],
  ["neo4j", "python"],
  ["git", "github"],
  ["github", "nextjs"],
  ["figma", "tailwind"],
  ["figma", "canva"],
  ["canva", "wordpress"],
];

export const extraTechnologies = [
  "Gemini API",
  "Local LLM",
  "Vision API",
  "SHAP",
  "GSAP",
  "Three.js",
  "Shadcn",
  "NextAuth",
  "AWS S3",
  "Docker",
  "Cloudflare",
  "Razorpay",
  "Resend",
  "Algolia",
  "Google Maps API",
  "Vapi API",
  "Bolna API",
  "Meta API",
  "FCM",
  "WooCommerce",
  "Elementor",
  "SMTP",
  "Web3",
];

export const projects = [
  {
    id: "gten",
    title: "Gten",
    category: "AI/ML Financial Forensics & Fraud Detection",
    sector: "PERSONAL",
    year: "2025",
    cover: "assets/gten.webp",
    url: "https://g-ten.devally.in",
    description:
      "An advanced financial forensics platform utilizing AI/ML models for real-time fund flow intelligence and anomaly detection. Developed during the prestigious national Idea 2.0 Hackathon organized by Union Bank of India.",
    tags: [
      "React.js",
      "Prisma",
      "PostgreSQL",
      "Neo4j",
      "Python",
      "FastAPI",
      "SHAP",
      "Gemini",
      "Resend",
    ],
    stack:
      "React.js, Prisma, PostgreSQL, Neo4j, Python, FastAPI, SHAP, Gemini, Resend",
  },
  {
    id: "sitepilot",
    title: "Sitepilot",
    category: "AI Multi-Tenant Custom Website Engine",
    sector: "PERSONAL",
    year: "2026",
    cover: "assets/sitepilot.webp",
    url: "https://spit-hackathon-2026.vercel.app/",
    description:
      "An AI-powered multi-tenant architecture engineered to autonomously generate, deploy, and manage enterprise-grade organizational websites natively. Built during SPIT Hackathon with dynamic theme synthesis and automated content provisioning.",
    tags: [
      "Next.js",
      "NextAuth",
      "Prisma",
      "Tailwind CSS",
      "Shadcn",
      "PostgreSQL",
      "AWS S3",
      "Cloudflare",
      "Local LLM",
    ],
    stack:
      "Next.js, NextAuth, Prisma, Tailwind CSS, Shadcn, PostgreSQL, AWS S3, Cloudflare, Local LLM",
  },
  {
    id: "ecoflow",
    title: "EcoFlow",
    category: "Vision AI Gamified Waste Management",
    sector: "PERSONAL",
    year: "2026",
    cover: "assets/ecoflow.webp",
    url: "https://ecoflow.devally.in",
    description:
      "A revolutionary waste management platform leveraging Google Gemini 2.0 Flash AI for intelligent waste verification. Optimizes municipal collection routes with real-time tracking and incentivizes citizen participation via a gamified QR verification marketplace.",
    tags: [
      "Next.js",
      "NextAuth",
      "Vision API",
      "Prisma",
      "PostgreSQL",
      "Google Maps API",
      "AWS S3",
    ],
    stack:
      "Next.js, NextAuth, Vision API, Prisma, PostgreSQL, Google Maps API, AWS S3",
  },
  {
    id: "thikana",
    title: "Thikana",
    category: "Local Business Growth & Storefront SaaS",
    sector: "PERSONAL",
    year: "2025",
    cover: "assets/thikana.webp",
    url: "https://tech-thikana.devally.in",
    description:
      "A powerful SaaS platform enabling local businesses to launch customizable digital storefronts, automate promotional offers, and amplify digital presence. Winner of 2+ National Level Competitions (including Technions 2026) and selected for DiPEx 2025.",
    tags: [
      "Next.js",
      "NextAuth",
      "Firebase",
      "Tailwind CSS",
      "Shadcn",
      "AWS S3",
      "Google Maps API",
      "Vapi API",
      "React Native",
      "Python",
      "Algolia",
      "Razorpay",
      "Gemini API",
    ],
    stack:
      "Next.js, NextAuth, Firebase, Tailwind CSS, Shadcn, AWS S3, Google Maps API, Vapi API, React Native, Python, Algolia, Razorpay, Gemini API",
  },
  {
    id: "eve-manager",
    title: "EVE Manager",
    category: "Institutional Event & Campus Ecosystem",
    sector: "PERSONAL",
    year: "2024",
    cover: "assets/evemanager.webp",
    url: "https://evemanager.vercel.app",
    description:
      "An end-to-end event management SaaS featuring instant QR-based attendance verification, role-based access control, volunteer workflows, automated payment gateways, real-time analytics, and a built-in virtual meeting portal. Technothon '23 Winning Project.",
    tags: ["Next.js", "Firebase", "Tailwind CSS", "Razorpay", "Resend"],
    stack: "Next.js, Firebase, Tailwind CSS, Razorpay, Resend",
  },
  {
    id: "booknow",
    title: "BookNow",
    category: "Smart Scheduling & Consultation SaaS",
    sector: "PERSONAL",
    year: "2025",
    cover: "assets/booknow.webp",
    url: "https://booknow.devally.in",
    description:
      "A high-performance appointment booking product featuring smart automated scheduling, integrated payment processing, intelligent SMS/email reminders, and deep analytical dashboards within a highly secure architecture. Odoo × SPIT National Hackathon Winner (1st Runner-Up).",
    tags: [
      "Next.js",
      "Tailwind CSS",
      "Shadcn",
      "NextAuth",
      "Prisma",
      "PostgreSQL",
      "Razorpay",
      "Bolna API",
      "Meta API",
    ],
    stack:
      "Next.js, Tailwind CSS, Shadcn, NextAuth, Prisma, PostgreSQL, Razorpay, Bolna API, Meta API",
  },
  {
    id: "ngo-connect",
    title: "NGO Connect",
    category: "All-in-One NGO Management Ecosystem",
    sector: "PERSONAL",
    year: "2025",
    cover: "assets/ngoconnect.webp",
    url: "https://ngoconnect.devally.in/",
    description:
      "A centralized, transparent operational platform designed for NGOs to orchestrate activities, manage volunteer forces, and execute verified financial payouts through an integrated escrow system, ensuring total operational accountability.",
    tags: ["Next.js", "Firebase", "Tailwind CSS", "Shadcn", "Razorpay"],
    stack: "Next.js, Firebase, Tailwind CSS, Shadcn, Razorpay",
  },
  {
    id: "refkit",
    title: "Refkit",
    category: "Web3 Referral & On-Chain Reward Infrastructure",
    sector: "PERSONAL",
    year: "2026",
    cover: "assets/refkit.webp",
    url: null,
    description:
      "A decentralized Web3 referral and reward infrastructure. Enables brands to fund marketing campaigns directly with cryptocurrency, track referral attributions natively on-chain, and automatically distribute smart-contract rewards to brand advocates.",
    tags: [
      "Web3",
      "Smart Contracts",
      "On-Chain Tracking",
      "Crypto Payouts",
      "dApp",
    ],
    stack:
      "Web3, Smart Contracts, On-Chain Tracking, Crypto Payouts, dApp",
  },
  {
    id: "dev-ally",
    title: "Dev Ally | Digital Agency",
    category: "Flagship Agency Showcase & Client Success Portal",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/devally.webp",
    url: "https://www.devally.in/",
    description:
      "The official flagship website for Dev Ally, engineered to showcase high-impact digital services, case studies, and client transformation stories. Optimized for lightning-fast performance, technical SEO, and seamless content management.",
    tags: ["WordPress", "Elementor"],
    stack: "WordPress, Elementor",
  },
  {
    id: "brilliant-minds",
    title: "Brilliant Minds",
    category: "Byculla's Premier Tuition Portal & Admin Suite",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/brilliantmindsweb.webp",
    url: "https://brilliantminds.co.in",
    description:
      "A comprehensive web platform for Byculla's leading tuition institute, displaying academic programs, student toppers, and institutional events. Powered by a custom-built, full-featured administrative control panel for seamless academic management.",
    tags: [
      "Next.js",
      "Tailwind CSS",
      "Shadcn",
      "NextAuth",
      "Firebase",
      "Firebase Storage",
    ],
    stack:
      "Next.js, Tailwind CSS, Shadcn, NextAuth, Firebase, Firebase Storage",
  },
  {
    id: "brilliant-minds-app",
    title: "Brilliant Minds Application",
    category: "Student & Admin Academic Workflow App",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/brilliantmindsapp.webp",
    url: "https://app.brilliantminds.co.in",
    description:
      "A dedicated web application bridging administrators and students. Streamlines daily academic workflows including dynamic timetable scheduling, automated test scoring, attendance tracking, and instant broadcast announcements.",
    tags: ["React Native", "Firebase", "FCM"],
    stack: "React Native, Firebase, FCM",
  },
  {
    id: "the-common-people",
    title: "The Common People (TCP)",
    category: "Australian ACNC-Registered Humanitarian Portal",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/thecommonpeople.webp",
    url: "https://thecommonpeople.org/",
    description:
      "The digital home for an Australian ACNC-registered non-profit organization established in 2014. Engineered to drive global awareness and fundraising for child labor eradication, healthcare restoration, and formal education initiatives across international borders.",
    tags: ["WordPress", "Elementor"],
    stack: "WordPress, Elementor",
  },
  {
    id: "fyfo-health",
    title: "FYFO — Holistic Health",
    category: "High-Conversion Fitness Lead Generation Engine",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/fyfo.webp",
    url: "http://holistic-health.fyfo.in/",
    description:
      "A high-octane lead generation landing page built for a fitness coach on a mission to transform mindset and physical health. Features psychological conversion copywriting, instant lead capture forms, and automated real-time email dispatchers.",
    tags: ["Next.js", "Tailwind CSS", "Shadcn", "SMTP"],
    stack: "Next.js, Tailwind CSS, Shadcn, SMTP",
  },
  {
    id: "jennifers-flowers",
    title: "Jennifer’s Flowers",
    category: "Canadian Bespoke Floral E-Commerce Store",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/jenniferflowers.webp",
    url: "https://flowersinvaughan.ca/",
    description:
      "An elegant, high-converting e-commerce platform built for a Canada-based floral boutique in Vaughan. Features custom bouquet ordering workflows, multi-parameter product filtering, and localized delivery scheduling.",
    tags: ["WordPress", "Elementor", "WooCommerce"],
    stack: "WordPress, Elementor, WooCommerce",
  },
  {
    id: "rcs-uniforms",
    title: "RCS Uniforms",
    category: "Royal Crown School E-Commerce Distribution",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/royalcrownuniform.webp",
    url: "https://uniform.royalcrownschool.com/",
    description:
      "A robust, dedicated e-commerce distribution system developed for Royal Crown School in Canada. Streamlines the purchasing process for official school uniforms with automated sizing guides, inventory tracking, and student verification.",
    tags: ["WordPress", "Elementor", "WooCommerce"],
    stack: "WordPress, Elementor, WooCommerce",
  },
  {
    id: "navkar-store",
    title: "Navkar Academy Store",
    category: "Digital E-Book E-Commerce & Analytics Suite",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/navkar-academystore.webp",
    url: "https://navkar-academy-store.vercel.app/",
    description:
      "An automated digital e-commerce storefront for Navkar Academy selling proprietary E-Books. Features interactive cover page previews, secure digital document delivery, and a comprehensive admin suite tracking sales statistics and revenue analytics.",
    tags: ["Next.js", "Tailwind CSS", "Shadcn", "Firebase", "Razorpay"],
    stack: "Next.js, Tailwind CSS, Shadcn, Firebase, Razorpay",
  },
  {
    id: "navkar-academy",
    title: "Navkar Academy",
    category: "Playgroup & Early Childhood Institutional Portal",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/navkar-academy.webp",
    url: "https://navkar-academy.vercel.app/",
    description:
      "A warm, engaging landing experience designed for an early childhood playgroup school. Showcases interactive photo galleries, curriculum highlights, and upcoming campus events to prospective parents with delightful micro-animations.",
    tags: ["Next.js", "Tailwind CSS", "Shadcn"],
    stack: "Next.js, Tailwind CSS, Shadcn",
  },
  {
    id: "nutty-kids",
    title: "Nutty Kids",
    category: "Playful Digital Presence for Early Learning",
    sector: "CLIENT",
    year: "2025",
    cover: "assets/nuttykids.webp",
    url: "https://nuttykids.com",
    description:
      "A playful, modern landing platform engineered for a children's playgroup school. Highlights institutional values, event schedules, and vivid photographic galleries in a child-friendly, mobile-optimized interface.",
    tags: [
      "Landing Page",
      "Child Education",
      "Interactive Gallery",
      "Mobile Optimized",
      "Client Work",
    ],
    stack:
      "Landing Page, Child Education, Interactive Gallery, Mobile Optimized, Client Work",
  },
];

export const eras = [
  {
    id: "GENESIS",
    range: "2022–23",
    fullRange: "2022 – 2023",
    name: "Genesis",
    tagline: "First sparks. Curiosity becomes code.",
  },
  {
    id: "MOMENTUM",
    range: "2024",
    fullRange: "2024",
    name: "Momentum",
    tagline: "Velocity. Wins, internships, leadership.",
  },
  {
    id: "LEADERSHIP",
    range: "2025",
    fullRange: "2025",
    name: "Leadership",
    tagline: "Giving back. Founding, teaching, scaling.",
  },
  {
    id: "ASCENDANCE",
    range: "2026",
    fullRange: "2026",
    name: "Ascendance",
    tagline: "National stage. Building at full power.",
  },
];

export const milestones = [
  // GENESIS (7)
  {
    year: "2022 – 2025",
    title: "Diploma in Computer Engineering",
    organization: "Vidyalankar Polytechnic",
    location: "Mumbai, India",
    description:
      "Three-year full-time diploma in Computer Engineering, building core foundations in programming, data structures, operating systems, and software engineering.",
    highlight: "Graduated as Department Topper — CO Branch, 1st Year",
    type: "education",
    era: "GENESIS",
  },
  {
    year: "2022",
    title: "First Programming Languages: C & C++",
    organization: "Self-taught",
    location: "Mumbai",
    description:
      "Wrote my first lines of code — mastering procedural logic, pointers, memory management, and object-oriented principles with C and C++.",
    highlight: "Spark that ignited everything — the first program that actually ran",
    type: "education",
    era: "GENESIS",
  },
  {
    year: "2023",
    title: "Web Development: HTML, CSS, JavaScript",
    organization: "Self-taught",
    location: "Mumbai",
    description:
      "Dove into the web — mastered HTML semantics, CSS layouts, vanilla JavaScript, and quickly expanded into React, Next.js, Tailwind CSS, and modern frameworks.",
    highlight: "Built first full client websites within months of learning",
    type: "education",
    era: "GENESIS",
  },
  {
    year: "2023",
    title: "TechSpardha — First Competition Win",
    organization: "Vidyalankar Polytechnic",
    location: "Mumbai",
    description:
      "Won in 2 categories at TechSpardha, a prestigious tech project competition organized by Vidyalankar Polytechnic. First taste of competing — and winning — at the institutional level.",
    highlight: "Won in 2 categories — first competitive achievement in tech",
    type: "win",
    era: "GENESIS",
  },
  {
    year: "2023",
    title: "First DSA Competition Win",
    organization: "VP Techshala",
    location: "Mumbai",
    description:
      "Won a Data Structures & Algorithms competition organized by VP Techshala, proving early aptitude for algorithmic problem-solving under time pressure.",
    highlight: "Winner — proof that logic and speed were becoming second nature",
    type: "win",
    era: "GENESIS",
  },
  {
    year: "2023",
    title: "Topper — CO Department, 1st Year",
    organization: "Vidyalankar Polytechnic",
    location: "Mumbai",
    description:
      "Ranked as the top student in the Computer Engineering department (CO) for the first year of diploma, balancing academics with self-driven technical projects.",
    highlight: "Department Topper — academics and passion in parallel",
    type: "achievement",
    era: "GENESIS",
  },
  {
    year: "Aug – Dec 2023",
    title: "WordPress Developer — First Internship",
    organization: "Unscrap Media",
    location: "Vashi, Mumbai",
    description:
      "First professional internship — built and deployed WordPress websites for real clients, learning production workflows, client communication, and web publishing at scale.",
    highlight: "First professional experience — went from student to developer",
    type: "internship",
    era: "GENESIS",
  },
  // MOMENTUM (8)
  {
    year: "2024",
    title: "Technothon 24 — State Level Hackathon Winner",
    organization: "VES Polytechnic, Chembur",
    location: "Mumbai",
    description:
      "Won first state-level hackathon, Technothon 24, organized by VES Polytechnic. Competed against teams from across Maharashtra and secured 1st place with a high-impact technical solution.",
    highlight: "1st Place — First state-level hackathon win",
    type: "hackathon",
    era: "MOMENTUM",
  },
  {
    year: "2024",
    title: "Recursion 5.0 — Hackathon Winner",
    organization: "RGIT, Andheri",
    location: "Mumbai",
    description:
      "Won Recursion 5.0 hackathon organized by RGIT, Andheri. Delivered a full working prototype under intense time constraints, earning first place against strong competition from degree-level engineering students.",
    highlight: "1st Place — Won against degree-level engineers as a diploma student",
    type: "hackathon",
    era: "MOMENTUM",
  },
  {
    year: "2024",
    title: "VP Internal Hackathon Winner",
    organization: "Vidyalankar Polytechnic",
    location: "Mumbai",
    description:
      "Won the internal institutional hackathon at Vidyalankar Polytechnic — 3rd hackathon win in 2024, demonstrating consistent ability to execute under pressure and deliver production-grade solutions.",
    highlight: "1st Place — 3rd hackathon win in a single year",
    type: "hackathon",
    era: "MOMENTUM",
  },
  {
    year: "2024",
    title: "TechSpardha — Second Win",
    organization: "Vidyalankar Polytechnic",
    location: "Mumbai",
    description:
      "Won TechSpardha again, the prestigious tech project competition by Vidyalankar Polytechnic — a second consecutive win that cemented a reputation for delivering outstanding technical projects.",
    highlight: "Back-to-back TechSpardha champion",
    type: "win",
    era: "MOMENTUM",
  },
  {
    year: "2024",
    title: "2nd Place — DSA Competition",
    organization: "Vidyalankar Institute of Technology",
    location: "Mumbai",
    description:
      "Placed 2nd in a Data Structures & Algorithms competition at VIT, demonstrating continued algorithmic sharpness while simultaneously winning hackathons in the same period.",
    highlight: "2nd Place at VIT — consistent competitor across multiple disciplines",
    type: "win",
    era: "MOMENTUM",
  },
  {
    year: "Mar – Jun 2024",
    title: "Content & Design Team — IEEE Bombay Section",
    organization: "IEEE Bombay Section (SAAC)",
    location: "Mumbai",
    description:
      "Joined the Student Activities Advisory Committee (SAAC) of IEEE Bombay Section as a Content and Design team member — contributing to one of India's most active engineering chapters.",
    highlight: "Joined IEEE — contributing to India's premier engineering community",
    type: "achievement",
    era: "MOMENTUM",
  },
  {
    year: "Jun – Jul 2024",
    title: "Web Developer — Second Internship",
    organization: "Hertzsoft Technologies",
    location: "Mumbai",
    description:
      "2nd internship as a professional Web Developer at Hertzsoft Technologies — built client web applications using modern stacks, gaining real-world industry experience in product delivery and client management.",
    highlight: "Promoted from WordPress Dev to Full-Stack Web Developer",
    type: "internship",
    era: "MOMENTUM",
  },
  {
    year: "2024 – 2025",
    title: "App Development Head",
    organization: "VP Techshala",
    location: "Vidyalankar Polytechnic, Mumbai",
    description:
      "Appointed as App Development Head at VP Techshala — the student technical body. Led the app development vertical, organizing events, mentoring juniors, and driving technical culture in the institution.",
    highlight: "Led the app development vertical at institutional student body",
    type: "leadership",
    era: "MOMENTUM",
  },
  // LEADERSHIP (7)
  {
    year: "2025",
    title: "Taught 60+ Students — 3+ Events",
    organization: "VP Techshala",
    location: "Vidyalankar Polytechnic, Mumbai",
    description:
      "Conducted 3+ app development events and competitions, directly teaching and mentoring 60+ students in mobile development, cross-platform frameworks, and modern app architecture.",
    highlight: "60+ students mentored — the first time I gave back what I learned",
    type: "leadership",
    era: "LEADERSHIP",
  },
  {
    year: "2025",
    title: "DiPEx 2025 — State Level Exhibition Shortlist",
    organization: "Maharashtra & Goa State Competition",
    location: "Maharashtra",
    description:
      "Shortlisted for DiPEx 2025, the prestigious state-level diploma project exhibition for Maharashtra and Goa. Presented a SaaS solution over 3 days in a competitive technical exhibition setting.",
    highlight: "Selected for state-level SaaS exhibition — 3-day product showcase",
    type: "win",
    era: "LEADERSHIP",
  },
  {
    year: "2025",
    title: "OdooxSPIT — National Hackathon, 1st Runner-Up",
    organization: "Odoo × SPIT",
    location: "Mumbai",
    description:
      "Won 1st Runner-Up in OdooxSPIT, a national-level hackathon organized by Odoo and SPIT. Competed against the country's best engineering teams with a live technical solution built under pressure.",
    highlight: "National 1st Runner-Up — first national podium finish",
    type: "hackathon",
    era: "LEADERSHIP",
  },
  {
    year: "2025 – Present",
    title: "Started Freelancing",
    organization: "Independent",
    location: "Global Remote",
    description:
      "Launched independent freelancing — taking on full-stack development, AI integration, and product design projects for clients across sectors. Every project a new challenge, a new domain.",
    highlight: "First paying projects as a solo professional",
    type: "venture",
    era: "LEADERSHIP",
  },
  {
    year: "2025 – Present",
    title: "Co-founded DevAlly",
    organization: "DevAlly",
    location: "Mumbai / Remote",
    description:
      "Co-founded DevAlly, a digital agency offering full-stack development, AI solutions, and design services to businesses and startups. From solo developer to agency founder.",
    highlight: "From developer to founder — built a team, built a brand",
    type: "venture",
    era: "LEADERSHIP",
  },
  {
    year: "2025 – Present",
    title: "25+ Clients Served",
    organization: "DevAlly & Freelance",
    location: "Global",
    description:
      "Delivered projects for 25+ clients spanning startups, local businesses, e-commerce brands, and SaaS products — across web development, mobile apps, and AI automation.",
    highlight: "25+ clients — real products solving real problems",
    type: "venture",
    era: "LEADERSHIP",
  },
  {
    year: "2025 – Present",
    title: "B.E. Computer Engineering — SIES GST",
    organization: "SIES Graduate School of Technology",
    location: "Nerul, Navi Mumbai",
    description:
      "Completed diploma and directly admitted to B.E. Computer Engineering at SIES Graduate School of Technology — balancing advanced academics with freelancing, agency operations, and competitive achievements.",
    highlight: "Diploma to B.E. — never stopped building while learning",
    type: "education",
    era: "LEADERSHIP",
  },
  // ASCENDANCE (2 from yashnimse.dev + GDG on Campus preserved from The Climb)
  {
    year: "2026",
    title: "Technions — National Online Hackathon Winner",
    organization: "Technions (Powered by ElevenLabs)",
    location: "National (Online)",
    description:
      "Won Technions, a national-level online hackathon powered by ElevenLabs. Built and deployed an AI-powered solution leveraging cutting-edge voice AI technology against top engineering teams nationwide.",
    highlight: "National Winner — AI hackathon powered by ElevenLabs",
    type: "hackathon",
    era: "ASCENDANCE",
  },
  {
    year: "2026",
    title: "Innovations — National Project Competition Winner",
    organization: "SIES Graduate School of Technology",
    location: "Nerul, Navi Mumbai",
    description:
      "Won Innovations, a national-level project competition organized by SIES Graduate School of Technology — presenting a breakthrough technical project that earned top honors at the national stage.",
    highlight: "National Winner — back-to-back national victories in 2026",
    type: "win",
    era: "ASCENDANCE",
  },
  {
    year: "2026",
    title: "Organiser — Google Developer Groups on Campus",
    organization: "GDG on Campus · SIES GST",
    location: "Nerul, Navi Mumbai",
    description:
      "Organiser for Google Developer Groups on Campus at SIES Graduate School of Technology, helping foster community learning and developer events.",
    highlight: "Community leadership alongside national hackathon wins",
    type: "leadership",
    era: "ASCENDANCE",
  },
];

export const email = "yash@devally.in";
export const phone = "+91 8097310988";
export const location = "Mumbai / Global Remote";
export const contact = {
  heading: "Let’s create something worth becoming.",
  subline:
    "I am currently accepting select creative commissions, technical advisory roles, and collaborative projects for 2026 and beyond.",
  email,
  phone,
  location,
  copyright: "© 2026 Yash Nimse",
};

export const socialLinks = [
  ["GitHub", "https://github.com/Prg-Yash"],
  ["LinkedIn", "https://linkedin.com/in/yashnimse"],
  ["Instagram", "https://instagram.com/yash.nimse.92/"],
  ["LeetCode", "https://leetcode.com/u/yashnimse92/"],
  ["X", "https://x.com/yashnimse92"],
];

// Times are minutes after midnight in the illustrated world.
export const trail = [
  { name: "Start", place: "Base Camp", height: 1200, minutes: 360 },
  { name: "About me", place: "Pine Pass", height: 1860, minutes: 535 },
  { name: "Projects", place: "Glacier Lake", height: 2540, minutes: 800 },
  { name: "Experience", place: "Sunset Ridge", height: 3230, minutes: 1080 },
  { name: "Contact", place: "Summit Camp", height: 3890, minutes: 1260 },
];

// Derived summary export for Game Mode checkpoint notes (single source of truth).
export const journey = eras.map((era) => {
  const items = milestones.filter((m) => m.era === era.id);
  return [
    era.name + " (" + era.fullRange + ")",
    items.map((m) => m.title).join(" · "),
  ];
});
