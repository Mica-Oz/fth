"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import Icon from "./Icon";
import styles from "./ui.module.css";

export const NAV = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/tax-resolution", label: "Tax resolution" },
  { href: "/blog", label: "Resources" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
];

/**
 * tone="dark" overlays a midnight hero (transparent background).
 * tone="light" is the default white header for interior pages.
 */
export default function SiteHeader({ tone = "light" }: { tone?: "dark" | "light" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dark = tone === "dark";

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`${styles.header} ${dark ? styles.headerDark : styles.headerLight}`}>
      <div className={`wrap ${styles.headerIn}`}>
        <Logo dark={dark} />
        <nav className={styles.nav} aria-label="Primary">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={pathname?.startsWith(n.href) ? styles.navOn : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className={styles.headerRight}>
          <Link href="/login" className={styles.signin}>
            Sign in
          </Link>
          <Link href="/signup" className="btn btn-primary btn-sm">
            Get my free report
          </Link>
          <button className={styles.menuBtn} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>
      {open && (
        <div className={styles.drawer}>
          <nav aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
                <Icon name="chevron" />
              </Link>
            ))}
            <Link href="/login">
              Sign in
              <Icon name="chevron" />
            </Link>
          </nav>
          <Link href="/signup" className="btn btn-primary btn-lg btn-block">
            Get my free report
          </Link>
          <p className="fine">FreeTaxHistory is a private company and is not affiliated with the IRS.</p>
        </div>
      )}
    </header>
  );
}
