const responses = [
  {
    keywords: ["who", "about", "yourself", "adhirath"],
    reply:
      "I'm AK Bot — a portfolio assistant for Adhirath Kumar Dasgupta. Adhirath is an AI Systems Engineer based in Hyderabad, India, specialising in LLM integrations, AI agents, and scalable backend systems. How can I help you today?",
  },
  {
    keywords: ["project", "work", "built", "portfolio"],
    reply:
      "Adhirath has built production-ready AI agents, content generation pipelines, backend APIs, and workflow orchestration systems. You can view his projects, like his flagship Real-Time AI Mock Interviewer and Effective Weeks, directly in the Projects section!",
  },
  {
    keywords: ["skill", "tech", "stack", "language", "framework"],
    reply:
      "Adhirath's core stack includes Python (FastAPI, LangGraph), Google Gemini, LLM APIs, RAG systems, and distributed backend architectures. He's currently deepening his expertise in modern distributed systems while building AI-powered platforms at scale.",
  },
  {
    keywords: ["llm", "agent", "ai", "gemini", "openai", "langchain"],
    reply:
      "Adhirath specialises in LLM integrations and AI agent design — including multi-step agentic workflows using LangGraph, Gemini structured output pipelines, and RAG systems. He focuses on production-ready solutions rather than one-off prototypes.",
  },
  {
    keywords: ["contact", "email", "reach", "hire", "opportunity"],
    reply:
      "You can reach Adhirath at adhirathkdg@gmail.com, or connect on LinkedIn at linkedin.com/in/adhirath-kumar. He's open to conversations about full-time roles. The Contact page has a form too!",
  },
  {
    keywords: ["resume", "cv", "download"],
    reply:
      "You can download Adhirath's resume directly from the hero section on the Home page — just click the 'Download Resume' button!",
  },

  {
    keywords: ["location", "where", "india", "hyderabad", "remote"],
    reply:
      "Adhirath is based in Hyderabad, India. For full-time roles, the Contact page is the best way to reach him.",
  },
  {
    keywords: ["available", "availability", "hire", "opportunity", "freelance"],
    reply:
      "Adhirath is employed full-time and open to conversations about full-time roles. He isn't taking on freelance, consulting or contract work. He typically responds within two business days.",
  },
];

const fallback =
  "That's a great question! I'm best at answering questions about Adhirath's skills, projects, availability, and how to get in touch. Try asking about his tech stack, AI work, or how to reach him!";

export function getMockReply(message) {
  const lower = message.toLowerCase();
  const match = responses.find((r) => r.keywords.some((k) => lower.includes(k)));
  return match ? match.reply : fallback;
}
