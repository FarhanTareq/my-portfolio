import type { Project } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";

export function ProjectsSection({ projects }: { projects: Project[] }) {
  return (
    <section id="projects">
      <p className="kick rv">Some of Samples</p>
      <h2 className="rv">
        {projects.length} <span>Solutions</span>
      </h2>
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </section>
  );
}
