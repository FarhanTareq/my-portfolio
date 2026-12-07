"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type WordData = { text: string; cls: string; offset: number; group: 0 | 1 };

const WORDS: WordData[] = [
  { text: "Problem", cls: "pw", offset: 0, group: 0 },
  { text: "Solver", cls: "sw", offset: 8, group: 0 },
  { text: "Engineer", cls: "en", offset: 0, group: 1 },
];

type CharStyle = CSSProperties & { "--i": number; "--d": number };

export function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [active, setActive] = useState(0);
  const [out, setOut] = useState<number | null>(null);
  const activeRef = useRef(0);

  useEffect(() => {
    const fit = () => {
      const stage = stageRef.current;
      const big = bigRef.current;
      if (!stage || !big) return;
      const S = stage.clientWidth;
      const W = big.clientWidth;
      document.documentElement.style.setProperty("--S", `${S}px`);
      wordRefs.current.forEach((word, index) => {
        if (!word) return;
        word.style.fontSize = "100px";
        const max = index === 2 ? 230 : 260;
        word.style.fontSize = `${Math.min((100 * W * 0.94) / word.offsetWidth, max)}px`;
      });
    };

    fit();
    window.addEventListener("resize", fit);
    if (document.fonts) document.fonts.ready.then(fit).catch(() => undefined);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const previous = activeRef.current;
      const next = (previous + 1) % 2;
      activeRef.current = next;
      setActive(next);
      setOut(previous);
      window.setTimeout(() => {
        setOut((value) => (value === previous ? null : value));
      }, 550);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const image = imgRef.current;
    if (!stage || !image || !window.matchMedia("(hover:hover)").matches) return;

    const move = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      image.style.transform = `translate(${x * 10}px,${y * 6}px)`;
    };
    const leave = () => {
      image.style.transform = "";
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="stage" id="tilt" ref={stageRef}>
      <svg className="curve" viewBox="0 0 400 400" fill="none" stroke="currentColor">
        <path d="M300 40c60-10 100 40 70 100" />
        <path d="M30 190C-20 260 20 330 80 340" />
      </svg>
      <div className="big" id="big" aria-label="Problem Solver, Engineer" ref={bigRef}>
        {WORDS.map((word, wordIndex) => {
          const chars = Array.from(word.text);
          return (
            <span
              key={word.cls}
              className={`word ${word.cls}${active === word.group ? " in" : ""}${
                out === word.group ? " out" : ""
              }`}
              ref={(element) => {
                wordRefs.current[wordIndex] = element;
              }}
              style={{ "--n": chars.length - 1 } as CSSProperties}
            >
              {chars.map((char, charIndex) => (
                <span
                  key={`${word.cls}-${charIndex}`}
                  className="ch"
                  style={{ "--i": charIndex, "--d": charIndex + word.offset } as CharStyle}
                >
                  {char}
                </span>
              ))}
            </span>
          );
        })}
      </div>
      <div className="shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photo.png" alt="Farhan Tareq" fetchPriority="high" ref={imgRef} />
      </div>
    </div>
  );
}
