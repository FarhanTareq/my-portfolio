import type { Project } from "@/lib/types";
import { ContactForm } from "./ContactForm";
import { Connect } from "./Connect";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProjectsSection } from "./ProjectsSection";
import { Records } from "./Records";
import { RevealObserver } from "./RevealObserver";
import { ScrollToSection } from "./ScrollToSection";
import { Sprite } from "./Sprite";
import { Thoughts } from "./Thoughts";

export function SitePortfolio({
  projects,
  focus,
}: {
  projects: Project[];
  focus?: string;
}) {
  return (
    <>
      <Sprite />
      <Header />
      <Hero />
      <ProjectsSection projects={projects} />
      <Records />
      <Thoughts />
      <Connect />
      <ContactForm />
      <Footer />
      <RevealObserver />
      <ScrollToSection section={focus} />
    </>
  );
}
