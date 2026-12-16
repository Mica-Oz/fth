"use client";

import { useEffect, useState } from "react";
import s from "./legal.module.css";

/** Sticky table of contents with scroll-spy. */
export default function Toc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className={s.toc} aria-label="On this page">
      <span className={s.tocLabel}>On this page</span>
      <ol>
        {items.map((i, n) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>
              <span className={s.tocN}>{n + 1}</span>
              {i.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
