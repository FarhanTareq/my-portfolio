import {
  siDocker,
  siExpress,
  siGit,
  siJavascript,
  siLangchain,
  siMongodb,
  siNextdotjs,
  siN8n,
  siNodedotjs,
  siOpenjdk,
  siPostgresql,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
} from "simple-icons";
import type { CSSProperties } from "react";

type Logo = { path: string; hex: string };

const openai: Logo = {
  hex: "10A37F",
  path: "M12 2.2c.35 4.2 2.2 6.05 6.4 6.4-4.2.35-6.05 2.2-6.4 6.4-.35-4.2-2.2-6.05-6.4-6.4 4.2-.35 6.05-2.2 6.4-6.4Zm6.2 9.4c.2 2.4 1.26 3.46 3.66 3.66-2.4.2-3.46 1.26-3.66 3.66-.2-2.4-1.26-3.46-3.66-3.66 2.4-.2 3.46-1.26 3.66-3.66Z",
};

const GROUPS: { label: string; items: { name: string; icon: Logo }[] }[] = [
  {
    label: "Languages",
    items: [
      { name: "TypeScript", icon: siTypescript },
      { name: "JavaScript", icon: siJavascript },
      { name: "Python", icon: siPython },
      { name: "Java", icon: siOpenjdk },
    ],
  },
  {
    label: "Frameworks",
    items: [
      { name: "React", icon: siReact },
      { name: "Next.js", icon: siNextdotjs },
      { name: "Node.js", icon: siNodedotjs },
      { name: "Express", icon: siExpress },
      { name: "Tailwind CSS", icon: siTailwindcss },
    ],
  },
  {
    label: "Data & Tools",
    items: [
      { name: "MongoDB", icon: siMongodb },
      { name: "PostgreSQL", icon: siPostgresql },
      { name: "Docker", icon: siDocker },
      { name: "Git", icon: siGit },
    ],
  },
  {
    label: "AI & Automation",
    items: [
      { name: "OpenAI", icon: openai },
      { name: "LangChain", icon: siLangchain },
      { name: "n8n", icon: siN8n },
    ],
  },
];

export function Skills() {
  return (
    <div className="skills a" style={{ "--d": ".5s" } as CSSProperties} aria-label="Technical skills">
      <div className="skills-head">
        <span className="skills-kicker">Core stack</span>
      </div>
      <div className="skills-groups">
        {GROUPS.map((group) => (
          <div className="skill-group" key={group.label}>
            <p className="skill-group-label">{group.label}</p>
            <div className="skill-row">
              {group.items.map(({ name, icon }) => (
                <span className="skill" key={name}>
                  <span className="lg" aria-hidden="true">
                    <svg viewBox="0 0 24 24" focusable="false">
                      <path d={icon.path} fill={`#${icon.hex}`} />
                    </svg>
                  </span>
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
