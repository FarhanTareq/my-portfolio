"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const RESUME_URL =
  "https://drive.google.com/file/d/1Y2mnh4Gar1GMt6EyN7EhYrRKBdlpLNhS/view?usp=drivesdk";
const HIDE_RESUME = true;

const NAV = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/records", label: "Records" },
  { href: "/thoughts", label: "My Thoughts" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const nameRef = useRef<HTMLSpanElement>(null);
  const taglineRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const fitTag = () => {
      const name = nameRef.current;
      const tagline = taglineRef.current;
      if (!name || !tagline) return;
      tagline.style.letterSpacing = "0";
      tagline.style.fontSize = "";
      const width = name.offsetWidth;
      const count = tagline.textContent?.length || 1;
      let fontSize = parseFloat(getComputedStyle(tagline).fontSize);
      let measured = tagline.scrollWidth;
      if (measured > width) {
        fontSize *= (width / measured) * 0.98;
        tagline.style.fontSize = `${fontSize}px`;
        measured = tagline.scrollWidth;
      }
      tagline.style.letterSpacing = `${Math.max(
        0,
        Math.min((width - measured) / count - 0.1, fontSize * 0.22),
      )}px`;
    };
    fitTag();
    window.addEventListener("resize", fitTag);
    if (document.fonts) document.fonts.ready.then(fitTag).catch(() => undefined);
    return () => window.removeEventListener("resize", fitTag);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (burgerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggleTheme() {
    const nextDark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = nextDark ? "dark" : "light";
    try {
      localStorage.setItem("ft-theme", nextDark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <header>
        <Link href="/" className="logo" onClick={() => setOpen(false)}>
          <span className="nm" ref={nameRef}>
            Farhan Tareq
          </span>
          <span className="tag" ref={taglineRef}>
            Engineer • Problem Solver
          </span>
        </Link>
        <div className="header-actions">
          <button
            className="theme-toggle"
            type="button"
            aria-label="Toggle color theme"
            onClick={toggleTheme}
          >
            <svg
              className="theme-icon moon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
              <path d="m16 4 .7 1.8 1.8.7-1.8.7L16 9l-.7-1.8-1.8-.7 1.8-.7L16 4Z" />
            </svg>
            <svg
              className="theme-icon sun"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          </button>
          <button
            ref={burgerRef}
            className="burger"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
      </header>
      <nav
        ref={menuRef}
        id="site-menu"
        className={`menu${open ? " open" : ""}`}
        aria-label="Main navigation"
      >
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </Link>
        ))}
        <a
          href={RESUME_URL}
          target="_blank"
          rel="noopener"
          className={HIDE_RESUME ? "site-hidden" : undefined}
          onClick={() => setOpen(false)}
        >
          Download Resume
        </a>
        <Link href="/contact" className="hl" onClick={() => setOpen(false)}>
          Contact
        </Link>
      </nav>
    </>
  );
}
