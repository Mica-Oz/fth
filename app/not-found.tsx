import Link from "next/link";
import SiteHeader from "@/app/ui/SiteHeader";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import s from "./not-found.module.css";

const LINKS = [
  { href: "/", label: "Home", text: "Start from the beginning." },
  { href: "/how-it-works", label: "How it works", text: "The free report, step by step." },
  { href: "/blog", label: "Guides & articles", text: "Plain-English reads on IRS debt." },
  { href: "/contact", label: "Contact", text: "(888) 555-0142 · Mon–Fri, 8am–8pm ET" },
];

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className={s.main}>
        <div className={`wrap ${s.grid}`}>
          <div>
            <span className="eyebrow">Page not found</span>
            <h1 className="h1">This page isn’t on file</h1>
            <p className="lede" style={{ marginTop: 20, maxWidth: 520 }}>
              The link may be old, or the address may have a typo. Your account and your report are fine — this is just a page we
              can&apos;t find.
            </p>
            <div className="btn-row" style={{ marginTop: 32 }}>
              <Link href="/" className="btn btn-primary btn-lg">
                Back to home
              </Link>
              <Link href="/login" className="btn btn-secondary btn-lg">
                Sign in to my report
              </Link>
            </div>
          </div>
          <div className={s.code} aria-hidden="true">
            <span>4</span>
            <span className={s.mid}>0</span>
            <span>4</span>
          </div>
        </div>
        <div className={`wrap ${s.links}`}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={s.link}>
              <b>{l.label}</b>
              <span>{l.text}</span>
              <Icon name="arrow" />
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
