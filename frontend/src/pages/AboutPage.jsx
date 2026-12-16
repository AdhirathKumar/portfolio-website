import AboutSection from "../components/AboutSection";
import PageMeta from "../components/PageMeta";

export default function AboutPage() {
  return (
    <>
      <PageMeta
        title="About"
        description="Adhirath Kumar Dasgupta is an AI systems engineer in Hyderabad, India, building LLM pipelines, AI agents, RAG systems and scalable backends."
        path="/about"
      />
      <AboutSection />
    </>
  );
}
