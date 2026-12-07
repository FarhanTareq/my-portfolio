"use client";

import { useEffect, useState } from "react";

const TZ = { timeZone: "Asia/Dhaka" } as const;

export function LiveClock() {
  const [time, setTime] = useState({ hh: "--", mm: "--", ss: "--" });
  const [date, setDate] = useState("");
  const [day, setDay] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const [hh, mm, ss] = now
        .toLocaleTimeString("en-GB", { ...TZ, hour12: false })
        .split(":");
      setTime({ hh, mm, ss });
      setDate(
        now.toLocaleDateString("en-GB", {
          ...TZ,
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      );
      const hour = Number(hh) % 24;
      setDay(hour >= 6 && hour < 18 ? "☀️ Day" : "🌙 Night");
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="clock a" style={{ "--d": ".7s" } as React.CSSProperties}>
      <div className="ck-top">
        <span className="pulse" />
        <span className="ck-live">Live · Dhaka, Bangladesh</span>
      </div>
      <b>
        {time.hh}
        <em>:</em>
        {time.mm}
        <em>:</em>
        <span>{time.ss}</span>
      </b>
      <div className="ck-bot">
        <span>{date}</span>
        <small>{day}</small>
      </div>
    </div>
  );
}
