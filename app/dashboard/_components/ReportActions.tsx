"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/app/ui/Icon";
import a from "./actions.module.css";

/**
 * Download (simulated) + share with spouse. Sits in the dark report header.
 * `share` is off everywhere for now (Dec 2026); pass share to bring it back.
 * `download` is off for the free summary and the public sample: the PDF comes with the paid full report.
 */
export default function ReportActions({ share = false, download = true }: { share?: boolean; download?: boolean }) {
  const [dl, setDl] = useState<"idle" | "busy" | "done">("idle");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (dl !== "busy") return;
    const t = setTimeout(() => setDl("done"), 1200);
    return () => clearTimeout(t);
  }, [dl]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErr("Enter a valid email address.");
      return;
    }
    setErr("");
    setSent(email);
  };

  if (!download && !share) return null;

  return (
    <div className={a.wrap} ref={box}>
      {download && (
        <button className="btn btn-ghost btn-sm" onClick={() => setDl("busy")} disabled={dl === "busy"} aria-live="polite">
          <Icon name={dl === "done" ? "check" : "download"} />
          {dl === "idle" ? "Download PDF" : dl === "busy" ? "Preparing PDF…" : "PDF downloaded"}
        </button>
      )}
      {share && (
        <button className="btn btn-ghost btn-sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Icon name="users" /> Share with spouse
        </button>
      )}
      {open && (
        <div className={a.pop} role="dialog" aria-label="Share report with your spouse">
          {sent ? (
            <div>
              <p className={a.okHead}>
                <Icon name="check" /> Invite sent
              </p>
              <p className={a.text}>
                We emailed <b>{sent}</b> a secure link. They&apos;ll verify their phone before they can view the report. You can revoke access in
                Settings.
              </p>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 14 }} onClick={() => { setOpen(false); setSent(""); setEmail(""); }}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <p className={a.head}>Share with your spouse</p>
              <p className={a.text}>Useful if you filed jointly. They get view-only access to this report, nothing else.</p>
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor="spouse-email">Spouse&apos;s email</label>
                <input
                  id="spouse-email"
                  className="input"
                  type="email"
                  autoComplete="off"
                  placeholder="name@example.com"
                  value={email}
                  aria-invalid={!!err}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {err && <span className="error">{err}</span>}
              </div>
              <button className="btn btn-primary btn-block" style={{ marginTop: 14 }} type="submit">
                Send secure link
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
