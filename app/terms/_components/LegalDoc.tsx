import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Toc from "./Toc";
import s from "./legal.module.css";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
  draft?: boolean;
}

/** Shared layout for /terms and /privacy: light hero, sticky TOC, .prose body. */
export default function LegalDoc({
  title,
  lede,
  updated,
  notice,
  sections,
  other,
}: {
  title: string;
  lede: string;
  updated: string;
  notice?: React.ReactNode;
  sections: LegalSection[];
  other: { href: string; label: string };
}) {
  return (
    <>
      <PageHero tone="light" eyebrow="Legal" title={title} lede={lede}>
        <div className={s.heroMeta}>
          <span>{updated}</span>
          <Link href={other.href}>{other.label}</Link>
          <Link href="/contact">Questions? Contact us</Link>
        </div>
      </PageHero>
      <main className="wrap">
        <div className={s.layout}>
          {notice && <div className={s.notice}>{notice}</div>}
          <aside className={s.aside}>
            <Toc items={sections.map(({ id, title }) => ({ id, title }))} />
          </aside>
          <article className={s.doc}>
            <div className="prose">
              {sections.map((sec, i) => (
                <section key={sec.id} id={sec.id} className={s.sec}>
                  <h2>
                    <span className={s.secN}>{i + 1}.</span> {sec.title}
                    {sec.draft && <span className={`chip chip-amber ${s.draftChip}`}>Draft</span>}
                  </h2>
                  {sec.body}
                </section>
              ))}
            </div>
          </article>
        </div>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
