export const profile = {
  name: "Adhirath Kumar Dasgupta",
  shortName: "AK Dasgupta",
  role: "AI Systems Engineer",
  location: "Hyderabad, India",
  email: "adhirathkdg@gmail.com",
  resume: "/resume.pdf",
  sourceRepo: "https://github.com/AdhirathKumar/portfolio-website",
  links: [
    { label: "GitHub", href: "https://github.com/AdhirathKumar", handle: "github.com/AdhirathKumar" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/adhirath-kumar/", handle: "linkedin.com/in/adhirath-kumar" },
  ],
};

export const projects = [
  {
    slug: "ai-interviewer",
    title: "Real-Time AI Mock Interviewer",
    tagline: "Speech-to-speech interview practice.",
    desc: "A free, spoken mock interview built from the job you're applying for, relayed to Gemini Live over WebSockets and graded with feedback that quotes your answers. Unlimited on your own Gemini key, which never leaves the browser.",
    tags: ["Gemini Live", "WebSockets", "FastAPI", "Speech"],
    link: "https://ai-interviewer.akdasgupta.in",
    caseStudy: "/projects/ai-interviewer",
    status: "Live",
    accent: "signal",
  },
  {
    slug: "effective-weeks",
    title: "Effective Weeks",
    tagline: "Your life, in weeks.",
    desc: "A human life as a grid of weeks, sized by life expectancy where you live. Mark milestones, then save it as a lock-screen wallpaper at any resolution. Nothing leaves the browser.",
    tags: ["React", "Canvas API", "World Bank data", "Vercel"],
    link: "https://effective-weeks.akdasgupta.in",
    status: "Live",
    accent: "ok",
  },
  {
    slug: "markdown-convert",
    title: "MarkdownConvert",
    tagline: "Private, in-browser document conversion.",
    desc: "Paste an AI chat answer or drop Markdown files and get a clean Word document or PDF, with math, Mermaid diagrams and a table of contents. Converts Word back to Markdown too, all without a server.",
    tags: ["React", "Tailwind CSS", "KaTeX", "Mermaid"],
    link: "https://markdown-convert.akdasgupta.in",
    status: "Live",
    accent: "slate",
  },
];

export const highlights = [
  { value: "1 hr → <5 min", label: "Analysis time per company profile, after building an LLM intelligence pipeline" },
  { value: "10,000+", label: "Users on platforms I've built serverless backends for" },
  { value: "GCP + AWS", label: "Production deployments across both clouds" },
];

export const focusAreas = [
  {
    icon: "hub",
    title: "LLM pipelines & agents",
    desc: "Multi-stage LLM pipelines, agentic workflows, RAG and semantic search — built to be reliable in production, not just in a demo.",
  },
  {
    icon: "dns",
    title: "Backend architecture",
    desc: "FastAPI services, event-driven design, auth and rate limiting — the unglamorous parts that keep AI features fast and safe.",
  },
  {
    icon: "cloud",
    title: "Cloud & delivery",
    desc: "Serverless on Cloud Run, Lambda and Step Functions, with CI/CD pipelines that make shipping boring in the best way.",
  },
];

export const skillGroups = [
  {
    label: "Specializations",
    items: ["Generative AI", "Agentic Workflows", "RAG Systems", "Semantic Search", "Backend Architecture", "Event-Driven Design"],
  },
  { label: "Languages & frameworks", items: ["Python", "FastAPI"], highlight: true },
  {
    label: "Google Cloud",
    items: ["Cloud Run", "Cloud Functions", "Vertex AI", "Artifact Registry", "Firestore", "BigQuery"],
  },
  {
    label: "AWS",
    items: ["Lambda", "Step Functions", "Bedrock", "S3", "RDS", "API Gateway"],
  },
  {
    label: "Data & infrastructure",
    items: ["PostgreSQL", "Docker", "Serverless", "JWT Auth", "REST APIs"],
  },
];
