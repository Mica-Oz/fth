"use client";

import { useState } from "react";
import PostCard from "./PostCard";
import { CATEGORIES, type Category, type Post } from "../posts";
import s from "../blog.module.css";

export default function PostGrid({ posts }: { posts: Post[] }) {
  const [cat, setCat] = useState<Category | "all">("all");
  const shown = cat === "all" ? posts : posts.filter((p) => p.category === cat);
  const count = (c: Category) => posts.filter((p) => p.category === c).length;

  return (
    <>
      <div className={s.toolbar}>
        <h2 className="h3">All articles</h2>
        <div className={s.filters} role="group" aria-label="Filter by topic">
          <button type="button" className={s.filter} aria-pressed={cat === "all"} onClick={() => setCat("all")}>
            All<span>{posts.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={s.filter} aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c}
              <span>{count(c)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={s.grid} aria-live="polite">
        {shown.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </>
  );
}
