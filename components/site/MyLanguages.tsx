"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  siAnthropic,
  siAuth0,
  siBetterauth,
  siC,
  siClaudecode,
  siCloudflare,
  siCplusplus,
  siCursor,
  siDjango,
  siDocker,
  siDotnet,
  siExpress,
  siFastapi,
  siFirebase,
  siGit,
  siGithubactions,
  siGithubcopilot,
  siGo,
  siGraphql,
  siJsonwebtokens,
  siKubernetes,
  siLangchain,
  siLetsencrypt,
  siLinux,
  siMongodb,
  siMysql,
  siN8n,
  siNestjs,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siOpenjdk,
  siOwasp,
  siPhp,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siSpringsecurity,
  siSqlite,
  siSupabase,
  siSvelte,
  siTailwindcss,
  siTrpc,
  siTypescript,
  siJavascript,
  siVercel,
  siVite,
  siVuedotjs,
  siWebauthn,
} from "simple-icons";

type Logo = { path: string; hex: string };
type Level = "Expert" | "Advanced" | "Working" | "Familiar";

type Tech = {
  name: string;
  icon: Logo;
  level: Level;
  note: string;
};

type Category = {
  id: string;
  label: string;
  short: string;
  blurb: string;
  accent: string;
  items: Tech[];
};

const openai: Logo = {
  hex: "10A37F",
  path: "M12 2.2c.35 4.2 2.2 6.05 6.4 6.4-4.2.35-6.05 2.2-6.4 6.4-.35-4.2-2.2-6.05-6.4-6.4 4.2-.35 6.05-2.2 6.4-6.4Zm6.2 9.4c.2 2.4 1.26 3.46 3.66 3.66-2.4.2-3.46 1.26-3.66 3.66-.2-2.4-1.26-3.46-3.66-3.66 2.4-.2 3.46-1.26 3.66-3.66Z",
};

const lock: Logo = {
  hex: "3B4BA6",
  path: "M12 1.8a5.2 5.2 0 0 0-5.2 5.2v2.4H6a2.2 2.2 0 0 0-2.2 2.2v8A2.2 2.2 0 0 0 6 21.8h12a2.2 2.2 0 0 0 2.2-2.2v-8A2.2 2.2 0 0 0 18 9.4h-.8V7A5.2 5.2 0 0 0 12 1.8Zm0 2.4A2.8 2.8 0 0 1 14.8 7v2.4H9.2V7A2.8 2.8 0 0 1 12 4.2Zm0 9.1a2 2 0 0 1 1.2 3.6v1.7a1.2 1.2 0 0 1-2.4 0v-1.7a2 2 0 0 1 1.2-3.6Z",
};

const CATEGORIES: Category[] = [
  {
    id: "languages",
    label: "Programming Languages",
    short: "Languages",
    blurb: "The core languages I reach for to turn ideas into working software.",
    accent: "#4f6bff",
    items: [
      { name: "TypeScript", icon: siTypescript, level: "Expert", note: "Type-safe apps across the whole stack." },
      { name: "JavaScript", icon: siJavascript, level: "Expert", note: "ES2023+, async patterns, browser & Node." },
      { name: "Python", icon: siPython, level: "Advanced", note: "Automation, scripting and AI workloads." },
      { name: "Java", icon: siOpenjdk, level: "Advanced", note: "OOP foundations and JVM services." },
      { name: "C", icon: siC, level: "Working", note: "Memory, pointers and low-level logic." },
      { name: "C++", icon: siCplusplus, level: "Working", note: "Algorithms and performance-critical code." },
      { name: "C# / .NET", icon: siDotnet, level: "Working", note: "Typed services and desktop tooling." },
      { name: "PHP", icon: siPhp, level: "Working", note: "Server-rendered pages and classic APIs." },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks & Libraries",
    short: "Frameworks",
    blurb: "Modern, in-demand frameworks I use to ship fast, reliable products.",
    accent: "#0ea5e9",
    items: [
      { name: "React", icon: siReact, level: "Expert", note: "Component architecture and hooks." },
      { name: "Next.js", icon: siNextdotjs, level: "Expert", note: "App Router, SSR and full-stack routes." },
      { name: "Node.js", icon: siNodedotjs, level: "Advanced", note: "APIs, streams and backend logic." },
      { name: "Express", icon: siExpress, level: "Advanced", note: "Minimal, fast HTTP services." },
      { name: "NestJS", icon: siNestjs, level: "Working", note: "Structured, scalable TypeScript APIs." },
      { name: "Tailwind CSS", icon: siTailwindcss, level: "Expert", note: "Utility-first responsive interfaces." },
      { name: "Vite", icon: siVite, level: "Working", note: "Instant dev server and bundling." },
      { name: "tRPC", icon: siTrpc, level: "Working", note: "End-to-end typesafe APIs." },
      { name: "GraphQL", icon: siGraphql, level: "Working", note: "Typed queries and schema design." },
      { name: "FastAPI", icon: siFastapi, level: "Working", note: "Fast, typed Python services." },
      { name: "Django", icon: siDjango, level: "Familiar", note: "Batteries-included Python web." },
      { name: "Vue", icon: siVuedotjs, level: "Familiar", note: "Reactive component interfaces." },
      { name: "Svelte", icon: siSvelte, level: "Familiar", note: "Compiled, lightweight UIs." },
    ],
  },
  {
    id: "ai",
    label: "AI Coding Tools",
    short: "AI Tools",
    blurb: "AI-native workflow — from agentic coding to production LLM pipelines.",
    accent: "#8b5cf6",
    items: [
      { name: "Claude Code", icon: siClaudecode, level: "Expert", note: "Agentic coding, refactors and reviews in the terminal." },
      { name: "Cursor", icon: siCursor, level: "Advanced", note: "AI-native editor for rapid iteration." },
      { name: "GitHub Copilot", icon: siGithubcopilot, level: "Advanced", note: "Inline suggestions and chat in the editor." },
      { name: "ChatGPT / OpenAI", icon: openai, level: "Expert", note: "Prompting, ideation and API integration." },
      { name: "Anthropic API", icon: siAnthropic, level: "Advanced", note: "Claude models wired into real products." },
      { name: "LangChain", icon: siLangchain, level: "Advanced", note: "Chained LLM workflows and tools." },
      { name: "n8n", icon: siN8n, level: "Advanced", note: "Visual AI automations and integrations." },
      { name: "Prompt Engineering", icon: openai, level: "Expert", note: "Reliable, structured model instructions." },
    ],
  },
  {
    id: "data",
    label: "Databases & Data",
    short: "Data",
    blurb: "Storage choices for every shape of app, from relational to realtime.",
    accent: "#16a34a",
    items: [
      { name: "MongoDB", icon: siMongodb, level: "Advanced", note: "Document modeling with Mongoose." },
      { name: "PostgreSQL", icon: siPostgresql, level: "Advanced", note: "Relational schema and complex queries." },
      { name: "MySQL", icon: siMysql, level: "Working", note: "Classic relational storage." },
      { name: "Redis", icon: siRedis, level: "Working", note: "Caching, queues and sessions." },
      { name: "Prisma", icon: siPrisma, level: "Advanced", note: "Typed ORM and safe migrations." },
      { name: "SQLite", icon: siSqlite, level: "Working", note: "Embedded local databases." },
      { name: "Supabase", icon: siSupabase, level: "Working", note: "Postgres, auth and storage suite." },
      { name: "Firebase", icon: siFirebase, level: "Working", note: "Realtime data and app services." },
    ],
  },
  {
    id: "security",
    label: "Security & Auth",
    short: "Security",
    blurb: "Secure-by-design thinking: protect identity, data and transport.",
    accent: "#ef4444",
    items: [
      { name: "OWASP Top 10", icon: siOwasp, level: "Advanced", note: "Threat-aware, secure-by-design builds." },
      { name: "JWT", icon: siJsonwebtokens, level: "Advanced", note: "Signed tokens and session claims." },
      { name: "OAuth 2.0 / OIDC", icon: siAuth0, level: "Advanced", note: "Third-party login flows." },
      { name: "WebAuthn / Passkeys", icon: siWebauthn, level: "Working", note: "Passwordless biometric auth." },
      { name: "Better Auth", icon: siBetterauth, level: "Advanced", note: "Modern TypeScript auth stack." },
      { name: "bcrypt", icon: lock, level: "Advanced", note: "Salted password hashing." },
      { name: "HTTPS / TLS", icon: siLetsencrypt, level: "Advanced", note: "Encrypted transport and certificates." },
      { name: "Spring Security", icon: siSpringsecurity, level: "Working", note: "JVM authentication and authorization." },
    ],
  },
  {
    id: "devops",
    label: "DevOps & Cloud",
    short: "DevOps",
    blurb: "Ship, scale and monitor — the tooling that carries code to users.",
    accent: "#0891b2",
    items: [
      { name: "Docker", icon: siDocker, level: "Advanced", note: "Portable containers and builds." },
      { name: "Git", icon: siGit, level: "Expert", note: "Branching, rebasing and clean history." },
      { name: "GitHub Actions", icon: siGithubactions, level: "Advanced", note: "CI/CD pipelines and automation." },
      { name: "Vercel", icon: siVercel, level: "Advanced", note: "Edge deploys and preview URLs." },
      { name: "Cloudflare", icon: siCloudflare, level: "Working", note: "CDN, DNS and edge workers." },
      { name: "Kubernetes", icon: siKubernetes, level: "Familiar", note: "Container orchestration basics." },
      { name: "Linux", icon: siLinux, level: "Advanced", note: "Shell, servers and tooling." },
      { name: "Nginx", icon: siNginx, level: "Working", note: "Reverse proxy and static serving." },
      { name: "Go", icon: siGo, level: "Familiar", note: "Fast, concurrent services." },
    ],
  },
];

const LEVEL_CLASS: Record<Level, string> = {
  Expert: "lv-expert",
  Advanced: "lv-adv",
  Working: "lv-work",
  Familiar: "lv-fam",
};

const TOTAL = CATEGORIES.reduce((sum, category) => sum + category.items.length, 0);

function LogoMark({ icon, size = 20 }: { icon: Logo; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} focusable="false" aria-hidden="true">
      <path d={icon.path} fill={`#${icon.hex}`} />
    </svg>
  );
}

export function MyLanguages() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("all");

  const categories = useMemo(
    () => (active === "all" ? CATEGORIES : CATEGORIES.filter((category) => category.id === active)),
    [active],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const launch = () => {
    setActive("all");
    setOpen(true);
  };

  return (
    <>
      <div className="langs-launch-wrap">
        <button
          type="button"
          className="langs-launch"
          onClick={launch}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <span className="langs-launch-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="m8 9-3 3 3 3M16 9l3 3-3 3M13.5 7l-3 10" />
            </svg>
          </span>
          <span className="langs-launch-text">
            <b>My Languages</b>
            <small>Full stack &amp; tooling</small>
          </span>
          <span className="langs-launch-count">{TOTAL}+</span>
        </button>
      </div>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="langs-overlay" onClick={() => setOpen(false)}>
            <div
              className="langs-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="langs-title"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="langs-head">
                <div className="langs-head-glow" aria-hidden="true" />
                <div className="langs-head-top">
                  <div className="langs-head-text">
                    <p className="langs-kicker">The stack behind the work</p>
                    <h2 id="langs-title" className="langs-title">
                      My Languages <span>&amp; Toolkit</span>
                    </h2>
                    <p className="langs-sub">
                      Programming languages, in-demand frameworks, AI coding tools, databases and
                      security — everything I use to build smart, production-ready software.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="langs-close"
                    onClick={() => setOpen(false)}
                    aria-label="Close languages panel"
                    autoFocus
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="langs-stats">
                  <span>
                    <b>{TOTAL}+</b> technologies
                  </span>
                  <span>
                    <b>{CATEGORIES.length}</b> stacks
                  </span>
                  <span>
                    <b>24/7</b> AI-assisted
                  </span>
                </div>
              </header>

              <div className="langs-tools" role="tablist" aria-label="Filter by category">
                <button
                  type="button"
                  role="tab"
                  aria-selected={active === "all"}
                  className={`langs-chip${active === "all" ? " on" : ""}`}
                  onClick={() => setActive("all")}
                >
                  <span className="langs-chip-dot" style={{ background: "linear-gradient(135deg,#4f6bff,#8b5cf6)" }} />
                  All
                </button>
                {CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={active === category.id}
                    className={`langs-chip${active === category.id ? " on" : ""}`}
                    onClick={() => setActive(category.id)}
                  >
                    <span className="langs-chip-dot" style={{ background: category.accent }} />
                    {category.short}
                  </button>
                ))}
              </div>

              <div className="langs-body">
                {categories.map((category) => (
                  <section className="langs-cat" key={category.id} style={{ "--cat": category.accent } as React.CSSProperties}>
                    <div className="langs-cat-head">
                      <span className="langs-cat-dot" aria-hidden="true" />
                      <div>
                        <h3>{category.label}</h3>
                        <p>{category.blurb}</p>
                      </div>
                    </div>
                    <div className="langs-grid">
                      {category.items.map((tech) => (
                        <article className="langs-card" key={`${category.id}-${tech.name}`}>
                          <span className="langs-ico" aria-hidden="true">
                            <LogoMark icon={tech.icon} />
                          </span>
                          <div className="langs-meta">
                            <div className="langs-name">
                              <span>{tech.name}</span>
                              <em className={`langs-lv ${LEVEL_CLASS[tech.level]}`}>{tech.level}</em>
                            </div>
                            <p className="langs-note">{tech.note}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
                <p className="langs-foot">
                  Always exploring new tools — currently going deeper into AI agents, edge
                  infrastructure and secure auth.
                </p>
                <div className="contact-quick">
                  <p>
                    <b>Need immediately?</b> Direct call/whatsapp me!
                  </p>
                  <div className="contact-actions">
                    <a className="btn" href="tel:+8801308880030">
                      <svg>
                        <use href="#ph" />
                      </svg>
                      Call now!
                    </a>
                    <a
                      className="btn ghost"
                      href="https://wa.me/8801308880030"
                      target="_blank"
                      rel="noopener"
                    >
                      <svg>
                        <use href="#wa" />
                      </svg>
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
