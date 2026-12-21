"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/app/ui/Logo";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { OFFER, specialist, type Stage } from "@/app/lib/sample";
import s from "./shell.module.css";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: "home" },
  { href: "/dashboard/report", label: "Tax history report", icon: "chart" },
  { href: "/dashboard/options", label: "Your options", icon: "scale" },
  { href: "/dashboard/documents", label: "Documents", icon: "folder" },
  { href: "/dashboard/messages", label: "Messages", icon: "chat" },
  { href: "/dashboard/settings", label: "Settings", icon: "settings" },
];

const TITLES: Record<string, string> = Object.fromEntries(NAV.map((n) => [n.href, n.label]));
const STAGE_IDS: Stage[] = ["authorize", "received", "sent", "transcripts", "ready", "resign"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const p = useFth();
  const taxpayer = p.user;
  const pathname = usePathname() ?? "/dashboard";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const applied = useRef(false);

  // ?stage=<id> previews a case state (prototype only). Applied once, after
  // stored state has loaded, so the stored value can't overwrite it.
  useEffect(() => {
    if (!p.ready || applied.current) return;
    applied.current = true;
    if (!p.demo) return; // live mode: no preview params
    const demo = p.demo;
    const qs = new URLSearchParams(window.location.search);
    const q = qs.get("stage") as Stage | null;
    if (q && STAGE_IDS.includes(q)) demo.set({ stage: q, signedIn: true, phoneVerified: true });
    // ?paid=expedite|unlock|none and ?meeting=1|0 preview the paid purchase states.
    const paid = qs.get("paid");
    if (paid === "none") demo.set({ purchase: null, consult: null, hold: null });
    if (paid === "expedite" || paid === "unlock")
      demo.set({
        purchase: { plan: paid, amount: OFFER[paid].price, paidAt: "2026-12-04T15:20:00.000Z", cardLast4: "4242", receiptId: paid === "expedite" ? "FTH-R-10482" : "FTH-R-10483" },
        hold: paid === "expedite" ? "requested" : null,
      });
    const meet = qs.get("meeting");
    if (meet === "0") demo.set({ consult: null });
    if (meet === "1") demo.set({ consult: { date: "2026-12-10", time: "11:00 AM CT", specialist: `${specialist.name}, ${specialist.title}` } });
  }, [p]);

  useEffect(() => setOpen(false), [pathname]);

  // live mode: an expired/revoked session lands here signed out → back to sign-in
  useEffect(() => {
    if (p.mode === "live" && p.ready && !p.signedIn) router.replace("/login");
  }, [p.mode, p.ready, p.signedIn, router]);

  const signOut = async () => {
    await p.signOut();
    router.push("/");
  };

  const isOn = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  const badge = (href: string) => {
    if (href === "/dashboard/report") return p.stage === "ready" ? { text: "Ready", tone: s.badgeNew } : { text: "Soon", tone: "" };
    if (href === "/dashboard/documents")
      return { text: p.documents ? String(p.documents.length) : p.stage === "ready" ? "3" : p.stage === "authorize" ? "0" : "2", tone: "" };
    if (href === "/dashboard/messages") return p.mode === "live" ? null : { text: "1", tone: s.badgeNew };
    return null;
  };

  const nav = (
    <nav className={s.nav} aria-label="Dashboard">
      {NAV.map((n) => {
        const b = badge(n.href);
        return (
          <Link key={n.href} href={n.href} className={`${s.navItem} ${isOn(n.href) ? s.navOn : ""}`} aria-current={isOn(n.href) ? "page" : undefined}>
            <Icon name={n.icon} size={16} />
            <span>{n.label}</span>
            {b && <em className={`${s.badge} ${b.tone}`}>{b.text}</em>}
          </Link>
        );
      })}
    </nav>
  );

  const sideFoot = (
    <>
      <div className={s.agent}>
        <div className={s.agentTop}>
          <span className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{specialist.initials}</span>
          <div>
            <b>{specialist.name}</b>
            <small>Your {specialist.title.toLowerCase()}</small>
          </div>
        </div>
        <p>Questions about your case? James reviews every report personally.</p>
        <div className={s.agentBtns}>
          <Link href="/dashboard/messages" className="btn btn-ghost btn-sm">
            <Icon name="chat" /> Message
          </Link>
          <a href={`tel:${specialist.phone.replace(/\D/g, "")}`} className="btn btn-ghost btn-sm">
            <Icon name="phone" /> Call
          </a>
        </div>
      </div>
      <div className={s.me}>
        <span className={s.meAv}>{taxpayer.initials}</span>
        <div className={s.meTx}>
          <b>{taxpayer.fullName}</b>
          <small className="mono">{taxpayer.caseId}</small>
        </div>
        <button className={s.signOut} onClick={signOut} aria-label="Sign out" title="Sign out">
          <Icon name="logout" size={16} />
        </button>
      </div>
    </>
  );

  return (
    <div className={s.app}>
      <aside className={s.side}>
        <Link href="/dashboard" className={s.logo} aria-label="FreeTaxHistory dashboard">
          <Mark dark size={26} />
          <span>
            FreeTaxHistory<em>.com</em>
          </span>
        </Link>
        {nav}
        <div className={s.sideFoot}>{sideFoot}</div>
      </aside>

      <div className={s.main}>
        <header className={s.top}>
          <Link href="/dashboard" className={s.mLogo} aria-label="FreeTaxHistory dashboard">
            <Mark dark size={26} />
          </Link>
          <h1 className={s.title}>{TITLES[pathname] ?? "Dashboard"}</h1>
          <div className={s.topRight}>
            <span className={s.secure}>
              <Icon name="lock" size={14} /> Encrypted session
            </span>
            <Link href="/faq" className={s.help}>
              <Icon name="info" size={16} /> <span>Help</span>
            </Link>
            <Link href="/dashboard/settings" className={s.topAv} aria-label="Account settings">
              {taxpayer.initials}
            </Link>
            <button className={s.menuBtn} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              <Icon name={open ? "close" : "menu"} size={20} />
            </button>
          </div>
        </header>

        {open && (
          <div className={s.drawer}>
            {nav}
            <div className={s.drawerFoot}>{sideFoot}</div>
          </div>
        )}

        {p.ready && !p.signedIn && p.mode === "prototype" && (
          <div className={s.guest}>
            <Icon name="info" size={18} />
            <p>
              <b>You&apos;re viewing the client dashboard as a guest.</b> Sign in to see your own case, or create a free account to start your
              report.
            </p>
            <div className={s.guestBtns}>
              <Link href="/login" className="btn btn-secondary btn-sm">
                Sign in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                Create account
              </Link>
            </div>
          </div>
        )}

        <main className={s.content}>{p.ready ? children : <div className={s.loading} aria-busy="true" />}</main>
      </div>
    </div>
  );
}
