import Link from "next/link";
import { ProjectList } from "@/components/admin/ProjectList";
import { isDbConfigured } from "@/lib/db";
import { getProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const projects = await getProjects({ includeUnpublished: true });
  const live = projects.filter((project) => project.published !== false).length;
  const drafts = projects.length - live;
  const images = projects.reduce((total, project) => total + project.images.length, 0);
  const sampleIds = projects.length > 0 && projects.every((project) => !/^[a-f0-9]{24}$/i.test(project.id));

  return (
    <>
      <header className="admin-pagehead">
        <div>
          <span className="admin-kicker">Overview</span>
          <h1>Content studio</h1>
          <p>Manage the projects shown on your portfolio, reorder them, and control which animations play.</p>
        </div>
        <div className="admin-actions">
          <Link className="admin-btn primary" href="/admin/new">
            + New project
          </Link>
          <a className="admin-btn" href="/" target="_blank" rel="noopener">
            View site ↗
          </a>
        </div>
      </header>

      {!isDbConfigured() ? (
        <div className="admin-error" style={{ marginBottom: 18 }}>
          MongoDB is not configured. The site is running on the built-in sample projects. Add
          MONGODB_URI to .env.local to enable creating and editing projects.
        </div>
      ) : sampleIds ? (
        <div className="admin-note" style={{ marginBottom: 18 }}>
          You are seeing the starter projects from code. Run <b>npm run seed</b> once to copy them into
          MongoDB, then they become editable here.
        </div>
      ) : null}

      <div className="admin-stats">
        <div className="admin-stat">
          <span>Total projects</span>
          <strong>{projects.length}</strong>
          <small>Across the whole portfolio</small>
        </div>
        <div className="admin-stat">
          <span>Live</span>
          <strong>{live}</strong>
          <small>Visible on the public site</small>
        </div>
        <div className="admin-stat">
          <span>Drafts</span>
          <strong>{drafts}</strong>
          <small>Hidden until published</small>
        </div>
        <div className="admin-stat">
          <span>Images</span>
          <strong>{images}</strong>
          <small>Uploaded across all projects</small>
        </div>
      </div>

      <section className="admin-card">
        <h2>Projects</h2>
        <p className="admin-muted">
          Use the arrows to change the order on the home page. Edits appear on the site right away.
        </p>
        <ProjectList projects={projects} />
      </section>
    </>
  );
}
