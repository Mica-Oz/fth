"use client";

import Link from "next/link";
import { useState } from "react";
import { useProto, type FilingType } from "@/app/lib/proto";
import type { Stage } from "@/app/lib/sample";
import styles from "./ui.module.css";

const STAGES: { id: Stage; label: string }[] = [
  { id: "authorize", label: "Needs 8821" },
  { id: "received", label: "Received" },
  { id: "sent", label: "Sent to IRS" },
  { id: "transcripts", label: "Transcripts in" },
  { id: "ready", label: "Report ready" },
  { id: "resign", label: "Re-sign needed" },
];

/**
 * Prototype-only panel for jumping between case states during a demo.
 * Not part of the product; remove when wiring to real data.
 */
export default function DemoControls() {
  const p = useProto();
  const [open, setOpen] = useState(false);
  if (!p.ready) return null;

  return (
    <div className={styles.demo}>
      {open && (
        <div className={styles.demoPanel} role="dialog" aria-label="Prototype controls">
          <div className={styles.demoHead}>
            <b>Prototype controls</b>
            <button onClick={() => setOpen(false)} aria-label="Close">×</button>
          </div>
          <p className={styles.demoLabel}>Case status</p>
          <div className={styles.demoGrid}>
            {STAGES.map((s) => (
              <button
                key={s.id}
                aria-pressed={p.stage === s.id}
                onClick={() => p.set({ stage: s.id, signedIn: true, phoneVerified: true })}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className={styles.demoLabel}>Filing type</p>
          <div className={styles.demoGrid}>
            {(["individual", "joint", "business"] as FilingType[]).map((f) => (
              <button key={f} aria-pressed={p.filingType === f} onClick={() => p.set({ filingType: f })}>
                {f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <p className={styles.demoLabel}>Paid purchase</p>
          <div className={styles.demoGrid}>
            <button aria-pressed={!p.purchase} onClick={() => p.set({ purchase: null, consult: null, hold: null })}>
              Not paid
            </button>
            <button
              aria-pressed={p.purchase?.plan === "expedite"}
              onClick={() =>
                p.set({
                  purchase: { plan: "expedite", amount: 89, paidAt: new Date().toISOString(), cardLast4: "4242", receiptId: "FTH-R-10482" },
                  hold: "requested",
                  owedRange: p.owedRange ?? "25-50",
                })
              }
            >
              Expedited
            </button>
            <button
              aria-pressed={p.purchase?.plan === "unlock"}
              onClick={() =>
                p.set({ purchase: { plan: "unlock", amount: 89, paidAt: new Date().toISOString(), cardLast4: "4242", receiptId: "FTH-R-10483" }, hold: null })
              }
            >
              Unlocked
            </button>
          </div>
          <div className={styles.demoLinks}>
            <Link href="/">Home</Link>
            <Link href="/signup">Sign up</Link>
            <Link href="/start">8821 flow</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/dashboard/report">Report</Link>
            <Link href="/expedite">$89 offer</Link>
            <Link href="/book">Book call</Link>
          </div>
          <button className={styles.demoReset} onClick={p.reset}>
            Reset prototype
          </button>
        </div>
      )}
      <button className={styles.demoBtn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        Demo
      </button>
    </div>
  );
}
