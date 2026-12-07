"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ProjectMedia } from "@/components/animations/ProjectMedia";
import type {
  AnimationPreset,
  Project,
  ProjectImage,
  ProjectLayout,
  ProjectStat,
  ProjectTheme,
} from "@/lib/types";
import { AnimationPicker } from "./AnimationPicker";
import { ImageUploader } from "./ImageUploader";

interface FormState {
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  tags: string[];
  url: string;
  ctaLabel: string;
  layout: ProjectLayout;
  theme: ProjectTheme;
  animation: AnimationPreset;
  images: ProjectImage[];
  stats: ProjectStat[];
  featured: boolean;
  published: boolean;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function makeState(project?: Project): FormState {
  return {
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    category: project?.category ?? "",
    summary: project?.summary ?? "",
    description: project?.description ?? "",
    tags: project?.tags ?? [],
    url: project?.url ?? "",
    ctaLabel: project?.ctaLabel ?? "Visit live website",
    layout: project?.layout ?? "default",
    theme: project?.theme ?? "default",
    animation: project?.animation ?? "auto",
    images: project?.images ?? [],
    stats: project?.stats ?? [],
    featured: project?.featured ?? false,
    published: project?.published ?? true,
  };
}

export function ProjectForm({
  mode,
  initialProject,
  uploadsEnabled,
}: {
  mode: "create" | "edit";
  initialProject?: Project;
  uploadsEnabled: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<FormState>(() => makeState(initialProject));
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [tagDraft, setTagDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function updateTitle(title: string) {
    setState((current) => ({
      ...current,
      title,
      slug: slugTouched ? current.slug : slugify(title),
    }));
  }

  function commitTag() {
    const tag = tagDraft.trim();
    if (!tag) return;
    setState((current) => {
      if (current.tags.includes(tag) || current.tags.length >= 24) return current;
      return { ...current, tags: [...current.tags, tag] };
    });
    setTagDraft("");
  }

  function removeTag(tag: string) {
    update(
      "tags",
      state.tags.filter((existing) => existing !== tag),
    );
  }

  function updateStat(index: number, patch: Partial<ProjectStat>) {
    setState((current) => ({
      ...current,
      stats: current.stats.map((stat, statIndex) =>
        statIndex === index ? { ...stat, ...patch } : stat,
      ),
    }));
  }

  function addStat() {
    setState((current) =>
      current.stats.length >= 6
        ? current
        : { ...current, stats: [...current.stats, { value: 0, suffix: "", label: "" }] },
    );
  }

  function removeStat(index: number) {
    setState((current) => ({
      ...current,
      stats: current.stats.filter((_, statIndex) => statIndex !== index),
    }));
  }

  const preview = useMemo<Project>(
    () => ({
      id: "preview",
      number: "01",
      order: 0,
      slug: state.slug || "preview",
      category: state.category || "Project category",
      title: state.title || "Untitled project",
      summary: state.summary || "A short summary will appear here.",
      description: state.description,
      tags: state.tags,
      url: state.url,
      ctaLabel: state.ctaLabel || "Visit live website",
      layout: state.layout,
      theme: state.theme,
      animation: state.animation,
      images: state.images,
      stats: state.stats,
      featured: state.featured,
      published: state.published,
    }),
    [state],
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!state.title.trim()) {
      setError("A title is required.");
      return;
    }
    if (!state.slug.trim()) {
      setError("A slug is required.");
      return;
    }
    if (!state.summary.trim()) {
      setError("A short summary is required.");
      return;
    }
    if (!state.images.length) {
      setError("Add at least one image.");
      return;
    }

    setBusy(true);
    const payload = {
      ...state,
      stats: state.stats.filter((stat) => stat.label.trim()),
      images: state.images.map((image) => ({
        ...image,
        alt: image.alt || image.caption || state.title,
      })),
    };
    const endpoint =
      mode === "create" ? "/api/projects" : `/api/projects/${initialProject?.id ?? ""}`;

    try {
      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const issue =
          Array.isArray(data.issues) && data.issues[0]
            ? `${data.issues[0].path}: ${data.issues[0].message}`
            : "";
        throw new Error(issue || data.error || "Could not save the project.");
      }
      router.push("/admin");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the project.");
      setBusy(false);
    }
  }

  async function removeProject() {
    if (!initialProject) return;
    if (!window.confirm(`Delete “${initialProject.title}” and its uploaded images?`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/projects/${initialProject.id}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not delete the project.");
      router.push("/admin");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete the project.");
      setBusy(false);
    }
  }

  return (
    <>
      <header className="admin-pagehead">
        <div>
          <span className="admin-kicker">{mode === "create" ? "New project" : "Edit project"}</span>
          <h1>{mode === "create" ? "Create a project" : initialProject?.title || "Edit project"}</h1>
          <p>Add screenshots, choose how they animate, and publish when it looks right.</p>
        </div>
        <div className="admin-actions">
          <Link className="admin-btn" href="/admin">
            Cancel
          </Link>
          <button className="admin-btn primary" type="submit" form="project-form" disabled={busy}>
            {busy ? "Saving…" : "Save project"}
          </button>
        </div>
      </header>

      <div className="admin-grid">
        <form id="project-form" className="admin-form" onSubmit={submit}>
          <section className="admin-card">
            <h2>Basics</h2>
            <p className="admin-muted">The words that appear next to the animation.</p>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label htmlFor="pf-title">Title</label>
                <input
                  id="pf-title"
                  className="admin-input"
                  value={state.title}
                  onChange={(event) => updateTitle(event.target.value)}
                  placeholder="MovexIT"
                  required
                />
              </div>
              <div className="admin-field">
                <label htmlFor="pf-slug">Slug</label>
                <input
                  id="pf-slug"
                  className="admin-input"
                  value={state.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    update("slug", event.target.value);
                  }}
                  placeholder="movexit"
                />
                <small>Lowercase letters, numbers and dashes.</small>
              </div>
              <div className="admin-field">
                <label htmlFor="pf-category">Category / eyebrow</label>
                <input
                  id="pf-category"
                  className="admin-input"
                  value={state.category}
                  onChange={(event) => update("category", event.target.value)}
                  placeholder="Automation studio · Toronto"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="pf-url">Live URL</label>
                <input
                  id="pf-url"
                  className="admin-input"
                  type="url"
                  value={state.url}
                  onChange={(event) => update("url", event.target.value)}
                  placeholder="https://example.com"
                />
              </div>
              <div className="admin-field full">
                <label htmlFor="pf-summary">Summary</label>
                <textarea
                  id="pf-summary"
                  className="admin-textarea"
                  value={state.summary}
                  onChange={(event) => update("summary", event.target.value)}
                  placeholder="One or two sentences about the problem and what you built."
                  style={{ minHeight: 74 }}
                />
              </div>
              <div className="admin-field full">
                <label htmlFor="pf-description">Description (optional)</label>
                <textarea
                  id="pf-description"
                  className="admin-textarea"
                  value={state.description}
                  onChange={(event) => update("description", event.target.value)}
                  placeholder="Anything else worth mentioning."
                />
              </div>
              <div className="admin-field full">
                <label htmlFor="pf-tags">Tags</label>
                <div className="admin-chips-editor">
                  {state.tags.map((tag) => (
                    <span className="admin-chip" key={tag}>
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove ${tag}`}>
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    id="pf-tags"
                    value={tagDraft}
                    onChange={(event) => setTagDraft(event.target.value)}
                    onBlur={commitTag}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === ",") {
                        event.preventDefault();
                        commitTag();
                      }
                    }}
                    placeholder="Add a tag and press Enter"
                  />
                </div>
              </div>
              <div className="admin-field">
                <label htmlFor="pf-layout">Layout</label>
                <select
                  id="pf-layout"
                  className="admin-select"
                  value={state.layout}
                  onChange={(event) => update("layout", event.target.value as ProjectLayout)}
                >
                  <option value="default">Default (text, then visual)</option>
                  <option value="reversed">Reversed (visual, then text)</option>
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="pf-theme">Theme</label>
                <select
                  id="pf-theme"
                  className="admin-select"
                  value={state.theme}
                  onChange={(event) => update("theme", event.target.value as ProjectTheme)}
                >
                  <option value="default">Default</option>
                  <option value="gold">Gold</option>
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="pf-cta">Button label</label>
                <input
                  id="pf-cta"
                  className="admin-input"
                  value={state.ctaLabel}
                  onChange={(event) => update("ctaLabel", event.target.value)}
                  placeholder="Visit live website"
                />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <h2>Images</h2>
            <p className="admin-muted">
              The first image is used as the thumbnail. Use the arrows on each image to reorder.
            </p>
            <ImageUploader
              images={state.images}
              onChange={(images) => update("images", images)}
              uploadsEnabled={uploadsEnabled}
            />
          </section>

          <section className="admin-card">
            <h2>Animation</h2>
            <p className="admin-muted">
              Leave it on Auto to match the animation to the image shapes, or pick one yourself.
            </p>
            <AnimationPicker
              value={state.animation}
              images={state.images}
              onChange={(animation) => update("animation", animation)}
            />
          </section>

          <section className="admin-card">
            <h2>Stats</h2>
            <p className="admin-muted">
              Optional numbers shown under the project when the gold theme is on.
            </p>
            {state.stats.length ? (
              <div className="admin-form" style={{ gap: 8 }}>
                {state.stats.map((stat, index) => (
                  <div className="admin-row" key={index} style={{ gap: 8 }}>
                    <input
                      className="admin-input"
                      style={{ maxWidth: 100 }}
                      type="number"
                      min={0}
                      value={stat.value}
                      onChange={(event) =>
                        updateStat(index, { value: Number(event.target.value) || 0 })
                      }
                      aria-label="Stat value"
                    />
                    <input
                      className="admin-input"
                      style={{ maxWidth: 76 }}
                      value={stat.suffix ?? ""}
                      onChange={(event) => updateStat(index, { suffix: event.target.value })}
                      placeholder="K"
                      aria-label="Stat suffix"
                    />
                    <input
                      className="admin-input"
                      value={stat.label}
                      onChange={(event) => updateStat(index, { label: event.target.value })}
                      placeholder="Live listings"
                      aria-label="Stat label"
                    />
                    <button
                      className="admin-btn sm danger"
                      type="button"
                      onClick={() => removeStat(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="admin-actions" style={{ marginTop: 10 }}>
              <button
                className="admin-btn sm"
                type="button"
                onClick={addStat}
                disabled={state.stats.length >= 6}
              >
                + Add stat
              </button>
            </div>
          </section>

          <section className="admin-card">
            <h2>Visibility</h2>
            <p className="admin-muted">Drafts stay in the admin but never appear on the site.</p>
            <label className="admin-switch">
              Published
              <input
                type="checkbox"
                checked={state.published}
                onChange={(event) => update("published", event.target.checked)}
              />
            </label>

            {error ? (
              <div className="admin-error" style={{ marginTop: 12 }}>
                {error}
              </div>
            ) : null}

            <div className="admin-actions" style={{ marginTop: 14 }}>
              <button className="admin-btn primary" type="submit" disabled={busy}>
                {busy ? "Saving…" : mode === "create" ? "Create project" : "Save changes"}
              </button>
              {mode === "edit" && initialProject ? (
                <button
                  className="admin-btn danger"
                  type="button"
                  onClick={() => void removeProject()}
                  disabled={busy}
                >
                  Delete project
                </button>
              ) : null}
            </div>
          </section>
        </form>

        <aside className="admin-preview">
          <div className="admin-card">
            <h2>Live preview</h2>
            <p className="admin-muted">Exactly how the animation will look on the site.</p>
            {preview.images.length ? (
              <ProjectMedia project={preview} />
            ) : (
              <div className="admin-empty">Add at least one image to see the animation.</div>
            )}
          </div>
          <div className="admin-note">
            Tip: portrait screenshots look best with the phone animation, wide screenshots with the
            browser, and six or more mixed images with the tilted wall.
          </div>
        </aside>
      </div>
    </>
  );
}
