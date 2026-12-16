import Link from "next/link";
import Logo from "./Logo";
import styles from "./ui.module.css";

const COLS = [
  {
    title: "Product",
    links: [
      ["Free tax history report", "/how-it-works"],
      ["See a sample report", "/sample-report"],
      ["Tax resolution", "/tax-resolution"],
      ["Free credit report", "/credit"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", "/about"],
      ["Partnerships", "/partnerships"],
      ["Careers", "/careers"],
      ["Contact", "/contact"],
    ],
  },
  {
    title: "Resources",
    links: [
      ["Guides & articles", "/blog"],
      ["FAQ", "/faq"],
      ["Security", "/security"],
      ["Sign in", "/login"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Terms of service", "/terms"],
      ["Privacy policy", "/privacy"],
    ],
  },
];

/**
 * Midnight footer. With `cta`, it opens with the horizon seam and a
 * closing call to action — the dark bookend to the homepage hero.
 */
export default function SiteFooter({ cta = true }: { cta?: boolean }) {
  return (
    <footer className={`on-dark ${styles.footer}`}>
      {cta && (
        <>
          <div className="horizon-up" />
          <div className="glow glow-center" />
          <div className={`wrap ${styles.cta}`}>
            <h2 className="display">
              See your IRS record <span className="grad-text">in about five days</span>
            </h2>
            <p className="lede">Free, confidential, and read-only. No credit card, and no obligation afterward.</p>
            <div className="btn-row" style={{ justifyContent: "center", marginTop: 36 }}>
              <Link href="/signup" className="btn btn-primary btn-lg">
                Get my free report
              </Link>
              <Link href="/sample-report" className="btn btn-ghost btn-lg">
                See a sample report
              </Link>
            </div>
          </div>
        </>
      )}
      <div className={`wrap ${styles.footIn}`} style={cta ? undefined : { marginTop: 0 }}>
        <div className={styles.footGrid}>
          <div>
            <Logo dark />
            <p className={styles.footAbout}>
              Your confidential IRS tax report — every year on file, explained in plain English, with a clear path forward.
            </p>
            <p className={styles.footContact}>
              (888) 555-0142 · Mon–Fri, 8am–8pm ET
              <br />
              support@freetaxhistory.com
            </p>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className={styles.footH}>{c.title}</h3>
              <ul className={styles.footList}>
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.legal}>
          <p>
            FreeTaxHistory.com is a private company. We are not the IRS and are not affiliated with any government agency. We obtain
            your IRS transcripts only with your signed Form 8821, which you can revoke at any time. Tax resolution services are provided
            by Legal Tax Defense.
          </p>
          <p className={styles.copy}>© 2026 FreeTaxHistory.com</p>
        </div>
      </div>
    </footer>
  );
}
