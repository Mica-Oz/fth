import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/app/ui/SiteHeader";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import { PostCover } from "./_components/PostCard";
import PostGrid from "./_components/PostGrid";
import { posts, fmtPostDate } from "./posts";
import s from "./blog.module.css";

export const metadata: Metadata = {
  title: "Guides & articles",
  description: "Plain-English guides to IRS debt, your rights as a taxpayer, and the deductions people most often get wrong.",
};

const FEATURED = "irs-time-limits";

export default function BlogIndex() {
  const featured = posts.find((p) => p.slug === FEATURED) ?? posts[0];
  const rest = posts.filter((p) => p.slug !== featured.slug);

  return (
    <>
      <SiteHeader />
      <main>
        <section className={s.indexHead}>
          <div className={`wrap ${s.indexHeadIn}`}>
            <div>
              <span className="eyebrow">Guides &amp; articles</span>
              <h1 className="h1">What the IRS doesn’t explain, in plain English</h1>
            </div>
            <p>
              Short reads on tax debt, your rights when dealing with the IRS, and the deductions people most often get wrong. Written by
              tax professionals, not marketers.
            </p>
          </div>
        </section>

        <section style={{ paddingBottom: 120 }}>
          <div className="wrap">
            <Link href={`/blog/${featured.slug}`} className={s.featured}>
              <div className={s.featuredCover}>
                <PostCover post={featured} size="lg" dark />
              </div>
              <div className={s.featuredBody}>
                <span className="chip chip-filed" style={{ alignSelf: "flex-start" }}>Featured</span>
                <h2 className="h2">{featured.title}</h2>
                <p className="lede">{featured.excerpt}</p>
                <div className={s.meta}>
                  <span>By {featured.author}</span>
                  <span className="mono">{fmtPostDate(featured.date)}</span>
                  <span>{featured.readingTime} min read</span>
                </div>
                <span className="btn btn-primary" style={{ marginTop: 12 }}>
                  Read the guide <Icon name="arrow" />
                </span>
              </div>
            </Link>

            <PostGrid posts={rest} />

            <div className={`notice notice-blue ${s.ageNote}`}>
              <Icon name="info" />
              <span>
                These articles were first published in 2022. The principles hold, but some figures — like the IRS interest rate — change
                every quarter. Your free report uses the numbers on your own IRS transcripts.
              </span>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
