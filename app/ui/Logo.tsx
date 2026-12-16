import Link from "next/link";
import styles from "./ui.module.css";

/** Refined FTH mark: an outlined square behind a solid square with a check. */
export function Mark({ size = 28, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="1.75" y="1.75" width="17.5" height="17.5" rx="3.5" stroke={dark ? "#59C8EA" : "#0A1763"} strokeOpacity={dark ? 0.75 : 0.35} strokeWidth="1.5" />
      <rect x="8" y="8" width="18.5" height="18.5" rx="4" fill="#2152FF" />
      <path d="m12.6 17.4 3.1 3.1 6.4-7.1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ dark = false, href = "/" }: { dark?: boolean; href?: string }) {
  return (
    <Link href={href} className={`${styles.logo} ${dark ? styles.logoDark : ""}`} aria-label="FreeTaxHistory home">
      <Mark dark={dark} />
      <span>
        FreeTaxHistory<em>.com</em>
      </span>
    </Link>
  );
}
