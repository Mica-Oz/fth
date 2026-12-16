"use client";

import { useEffect, useState } from "react";
import s from "../page.module.css";

/** Sticky topic list (desktop) / horizontal scroller (mobile) with scroll-spy. */
export default function TopicNav({ topics }: { topics: { id: string; title: string; count: number }[] }) {
  const [active, setActive] = useState(topics[0]?.id);

  useEffect(() => {
    const els = topics.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-120px 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [topics]);

  return (
    <nav className={s.nav} aria-label="FAQ topics">
      <span className={s.navLabel}>Topics</span>
      <ul>
        {topics.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} aria-current={active === t.id ? "true" : undefined} onClick={() => setActive(t.id)}>
              {t.title}
              <span>{t.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
