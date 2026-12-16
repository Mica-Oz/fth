import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/app/ui/SiteHeader";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import PostCard, { PostCover } from "../_components/PostCard";
import { posts, getPost, relatedPosts, fmtPostDate, type Block } from "../posts";
import s from "../blog.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article not found" };
  return { title: post.title, description: post.excerpt };
}

const anchor = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’'"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function renderBlock(b: Block, i: number) {
  switch (b.type) {
    case "h2":
      return (
        <h2 key={i} id={anchor(b.text)} style={{ scrollMarginTop: "calc(var(--header-h) + 24px)" }}>
          {b.text}
        </h2>
      );
    case "ul":
      return (
        <ul key={i}>
          {b.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      );
    case "quote":
      return <blockquote key={i}>{b.text}</blockquote>;
    default:
      return <p key={i}>{b.text}</p>;
  }
}

export default async function Article({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const headings = post.body.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");
  const related = relatedPosts(post);

  return (
    <>
      <SiteHeader />
      <main>
        <header className={s.artHead}>
          <div className="wrap">
            <Link href="/blog" className={s.crumb}>
              <Icon name="arrowLeft" /> Guides &amp; articles
            </Link>
            <div className={s.artTitleRow}>
              <div>
                <span className="chip chip-neutral">{post.category}</span>
                <h1 className="h1">{post.title}</h1>
                <div className={s.artMeta}>
                  <span>
                    By <b>{post.author}</b>
                  </span>
                  <span className="mono">{fmtPostDate(post.date)}</span>
                  <span>{post.readingTime} min read</span>
                </div>
              </div>
              <div className={s.artCover}>
                <PostCover post={post} />
              </div>
            </div>
          </div>
        </header>

        <div className="wrap">
          <div className={s.artGrid}>
            <article>
              <div className="prose">
                <p className={s.leadP}>{post.lead}</p>
                {post.body.map(renderBlock)}
              </div>

              <div className={s.byline}>
                <span className="avatar">AM</span>
                <div>
                  <p>
                    Written by <b>{post.author}</b>, first published {fmtPostDate(post.date)}.
                  </p>
                  <p style={{ marginTop: 6 }}>
                    This article is general information, not tax or legal advice for your situation. Tax rules, IRS interest rates and
                    thresholds change; check current figures with a tax professional before acting.
                  </p>
                </div>
              </div>

              <div className={`tile tile-mint ${s.endCta}`}>
                <div>
                  <span className="tile-label">Know where you stand first</span>
                  <h2 className="tile-title" style={{ marginTop: 10 }}>See what the IRS has on file for you</h2>
                  <p className="tile-text">
                    Every year from 2015 to 2024, your balance with penalties and interest, and your collection deadlines. Free and
                    read-only.
                  </p>
                </div>
                <div className="btn-row">
                  <Link href="/signup" className="btn btn-primary">
                    Get my free report <Icon name="arrow" />
                  </Link>
                </div>
              </div>
            </article>

            <aside className={s.aside} aria-label="Article tools">
              <div className={s.asideIn}>
                {headings.length > 2 && (
                  <nav className={s.toc} aria-label="In this article">
                    <span className="tile-label">In this article</span>
                    {headings.map((h) => (
                      <a key={h.text} href={`#${anchor(h.text)}`}>
                        {h.text}
                      </a>
                    ))}
                  </nav>
                )}
                <div className={`tile tile-dark ${s.ctaTile}`}>
                  <span className="tile-label">Free tax history report</span>
                  <h3 className="h4" style={{ color: "#fff" }}>Your IRS record, explained</h3>
                  <p className="tile-text">About five minutes to sign up. No credit card, and you can revoke access any time.</p>
                  <Link href="/signup" className="btn btn-primary btn-block">
                    Get my free report
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <section className="section-sm surface-canvas">
          <div className="wrap">
            <div className={s.toolbar} style={{ marginTop: 0 }}>
              <h2 className="h3">Keep reading</h2>
              <Link href="/blog" className="btn btn-secondary btn-sm">
                All articles
              </Link>
            </div>
            <div className={s.grid}>
              {related.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
