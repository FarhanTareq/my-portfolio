import type { Project } from "@/lib/types";
import { ProjectMedia } from "@/components/animations/ProjectMedia";

export function ProjectCard({ project }: { project: Project }) {
  const stats = project.stats ?? [];
  const classes = [
    "case",
    "rv",
    project.theme === "gold" ? "lc" : "",
    project.layout === "reversed" ? "rev" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={classes}>
      <div className="case-info">
        <em>
          {project.number} · {project.category}
        </em>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        {project.description ? <p className="more">{project.description}</p> : null}
        {project.tags.length ? (
          <ul className="chips">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}
        {stats.length ? (
          <div className="lc-stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <b>
                  <span data-n={stat.value}>0</span>
                  {stat.suffix ?? ""}
                </b>
                <small>{stat.label}</small>
              </div>
            ))}
          </div>
        ) : null}
        {project.url ? (
          <a className="btn" href={project.url} target="_blank" rel="noopener">
            {project.ctaLabel || "Visit live website"}
            <svg>
              <use href="#ar" />
            </svg>
          </a>
        ) : null}
      </div>
      <div className="case-vis">
        <ProjectMedia project={project} />
      </div>
    </article>
  );
}
