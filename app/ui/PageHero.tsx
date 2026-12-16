import SiteHeader from "./SiteHeader";

/**
 * Interior page header.
 * - tone="midnight": dark entrance with glow + horizon seam (use for top-level marketing pages)
 * - tone="light": white header band (use for utility pages: legal, contact, blog posts)
 * Renders the site header itself, so pages using PageHero should NOT render <SiteHeader/> again.
 */
export default function PageHero({
  eyebrow,
  title,
  lede,
  children,
  tone = "midnight",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
  tone?: "midnight" | "light";
}) {
  if (tone === "light") {
    return (
      <>
        <SiteHeader />
        <section style={{ padding: "88px 0 56px", borderBottom: "1px solid var(--line)" }}>
          <div className="wrap">
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h1 className="h1" style={{ maxWidth: 900 }}>{title}</h1>
            {lede && <p className="lede" style={{ marginTop: 20, maxWidth: 680 }}>{lede}</p>}
            {children && <div style={{ marginTop: 32 }}>{children}</div>}
          </div>
        </section>
      </>
    );
  }
  return (
    <section className="on-dark" style={{ paddingTop: "var(--header-h)" }}>
      <div className="glow" />
      <SiteHeader tone="dark" />
      <div className="wrap rise" style={{ position: "relative", zIndex: 2, padding: "96px var(--gutter) 200px" }}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="display" style={{ maxWidth: 940 }}>{title}</h1>
        {lede && <p className="lede" style={{ marginTop: 24, maxWidth: 640 }}>{lede}</p>}
        {children && <div style={{ marginTop: 36 }}>{children}</div>}
      </div>
      <div className="horizon-down" />
    </section>
  );
}
