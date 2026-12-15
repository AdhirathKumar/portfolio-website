import AboutSection from "../components/AboutSection";
import PageMeta from "../components/PageMeta";

export default function AboutPage() {
  return (
    <>
      <PageMeta
        title="About Me"
        description="Learn about Adhirath Kumar Dasgupta — an AI Systems Engineer from Hyderabad, India, specialising in LLMs, AI agents, RAG systems, and scalable backend development."
        path="/about"
      />
      <AboutSection />
    </>
  );
}
