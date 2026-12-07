import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroStage } from "./HeroStage";
import { LiveClock } from "./LiveClock";
import { MyLanguages } from "./MyLanguages";

const RESUME_URL =
  "https://drive.google.com/file/d/1Y2mnh4Gar1GMt6EyN7EhYrRKBdlpLNhS/view?usp=drivesdk";
const HIDE_RESUME = true;

export function Hero() {
  return (
    <section id="home" className="hero">
      <HeroStage />
      <MyLanguages />
      <p className="eyebrow a" style={{ "--d": ".1s" } as CSSProperties}>
        <span />
        Engineer · Problem Solver
        <span />
      </p>
      <h1 className="a" style={{ "--d": ".2s" } as CSSProperties}>
        Turning Problems Into <em>Smart Solutions</em>
      </h1>
      <p className="lead a" style={{ "--d": ".3s" } as CSSProperties}>
        I build intelligent software that simplifies life and transforms businesses.
      </p>
      <div className="cta a" style={{ "--d": ".4s" } as CSSProperties}>
        <Link className="btn dn" href="/projects">
          View My Projects
          <svg>
            <use href="#ad" />
          </svg>
        </Link>
        <a
          className={`btn ghost${HIDE_RESUME ? " site-hidden" : ""}`}
          href={RESUME_URL}
          target="_blank"
          rel="noopener"
        >
          Download Resume
          <svg>
            <use href="#dl" />
          </svg>
        </a>
      </div>
      <div className="socs a" style={{ "--d": ".5s" } as CSSProperties}>
        <a
          className="ico"
          href="https://github.com/FarhanTareq"
          target="_blank"
          rel="noopener"
          aria-label="GitHub"
        >
          <svg>
            <use href="#gh" />
          </svg>
        </a>
        <a
          className="ico"
          href="https://www.linkedin.com/in/farhan-tareq"
          target="_blank"
          rel="noopener"
          aria-label="LinkedIn"
        >
          <svg>
            <use href="#in" />
          </svg>
        </a>
        <a className="ico" href="mailto:farhantareqofficial@gmail.com" aria-label="Email">
          <svg>
            <use href="#ml" />
          </svg>
        </a>
      </div>
      <LiveClock />
      <Link className="scroll" href="/projects">
        <span className="mouse">
          <i />
        </span>
        <small>Scroll down</small>
      </Link>
    </section>
  );
}
