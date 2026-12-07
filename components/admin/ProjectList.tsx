"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getAnimationMeta, resolveAnimation } from "@/lib/animations";
import type { Project } from "@/lib/types";

export function ProjectList({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const ordered = [...projects].sort((a, b) => a.order - b.order);

  async function readError(response: Response, fallback: string) {
    const data = await response.json().catch(() => ({}));
    return data.error || fallback;
  }

  async function remove(project: Project) {
    if (!window.confirm(`Delete “${project.title}” and its uploaded images? This cannot be undone.`)) {
      return;
    }
    setBusy(project.id);
    setError("");
    try {
      const response = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await readError(response, "Could not delete this project."));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete this project.");
    } finally {
      setBusy(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    const ids = ordered.map((project) => project.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setBusy("reorder");
    setError("");
    try {
      const response = await fetch("/api/projects/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!response.ok) throw new Error(await readError(response, "Could not reorder projects."));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not reorder projects.");
    } finally {
      setBusy(null);
    }
  }

  if (!ordered.length) {
    return (
      <div className="admin-empty">
        No projects yet. <Link href="/admin/new">Create the first one</Link>.
      </div>
    );
  }

  return (
    <>
      {error ? <div className="admin-error">{error}</div> : null}
      <div className="admin-list">
        {ordered.map((project, index) => {
          const animation =
            project.animation && project.animation !== "auto"
              ? getAnimationMeta(project.animation).label
              : `Auto · ${getAnimationMeta(resolveAnimation("auto", project.images)).label}`;
          const thumb = project.images[0];
          const isBusy = busy === project.id || busy === "reorder";
          return (
            <div className="admin-row" key={project.id}>
              <div className="admin-thumb">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb.url} alt="" width={thumb.width} height={thumb.height} loading="lazy" />
                ) : null}
              </div>
              <div className="admin-row-main">
                <b>{project.title}</b>
                <small>
                  {project.number} · {animation} · {project.images.length} image
                  {project.images.length === 1 ? "" : "s"} · /{project.slug}
                </small>
              </div>
              <span className={`admin-badge ${project.published === false ? "draft" : "live"}`}>
                {project.published === false ? "Draft" : "Live"}
              </span>
              <div className="admin-row-actions">
                <button
                  className="admin-btn sm"
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0 || isBusy}
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  className="admin-btn sm"
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === ordered.length - 1 || isBusy}
                  aria-label="Move down"
                >
                  ↓
                </button>
                <Link className="admin-btn sm" href={`/admin/projects/${project.id}`}>
                  Edit
                </Link>
                <button
                  className="admin-btn sm danger"
                  type="button"
                  onClick={() => remove(project)}
                  disabled={busy === project.id}
                >
                  {busy === project.id ? "…" : "Delete"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
