"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { OFFER, fmtDate, usd } from "@/app/lib/sample";
import a from "../_components/app.module.css";
import st from "./page.module.css";

const PREFS = [
  { id: "status", t: "Case status updates", s: "When your request moves forward or needs attention" },
  { id: "report", t: "Report ready", s: "The moment your report has been reviewed" },
  { id: "messages", t: "Messages from your agent", s: "New replies from Marcus" },
  { id: "news", t: "Tips and product news", s: "Occasional guides about IRS deadlines" },
];

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={a.switch} onClick={() => onChange(!on)} />;
}

export default function SettingsPage() {
  const p = useFth();
  const live = p.mode === "live";
  const taxpayer = p.user;
  const router = useRouter();
  const [actionError, setActionError] = useState("");
  const [profile, setProfile] = useState({ first: taxpayer.firstName, last: taxpayer.lastName, email: taxpayer.email, phone: taxpayer.phone, address: taxpayer.address });
  const [saved, setSaved] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    "status.sms": true, "status.email": true, "report.sms": true, "report.email": true,
    "messages.sms": true, "messages.email": false, "news.sms": false, "news.email": false,
  });
  const [revoke, setRevoke] = useState<"idle" | "confirm" | "done">("idle");

  const upd = (k: keyof typeof profile) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setProfile((x) => ({ ...x, [k]: e.target.value }));
  };

  const signOut = async () => {
    await p.signOut();
    router.push("/");
  };
  const signOutEverywhere = async () => {
    setActionError("");
    const r = await p.revokeAll();
    if (!r.ok) return setActionError(r.error);
    router.push("/login");
  };
  const confirmRevoke = async () => {
    setActionError("");
    const r = await p.revoke8821();
    if (!r.ok) return setActionError(r.error);
    setRevoke("done");
  };
  const signedOn = p.signedAt ? fmtDate(p.signedAt.slice(0, 10), "short") : "Dec 2, 2026";

  const signed = p.stage !== "authorize";

  return (
    <>
      <div className={a.head}>
        <div>
          <h2 className="h2">Settings</h2>
          <p>Your profile, how we reach you, and the authorization that lets us see your IRS record.</p>
        </div>
      </div>

      {actionError && (
        <div className="notice notice-rose" role="alert" style={{ marginBottom: 20 }}>
          <Icon name="alert" />
          <span>{actionError}</span>
        </div>
      )}

      <div className={st.layout}>
        {/* profile */}
        <section className={`${a.card} ${st.sec}`} aria-labelledby="s-profile">
          <div className={st.secHead}>
            <h3 id="s-profile" className="h4">Profile</h3>
            <p className="small">Use your name exactly as it appears on your tax return.</p>
          </div>
          <form
            className={st.secBody}
            onSubmit={(e) => {
              e.preventDefault();
              // live: Resolve Core has no profile-update endpoint yet, so these fields are read-only
              if (!live) setSaved(true);
            }}
          >
            <div className="form-grid">
              <div className="field">
                <label htmlFor="pf-first">First name</label>
                <input id="pf-first" className="input" value={profile.first} onChange={upd("first")} readOnly={live} autoComplete="given-name" />
              </div>
              <div className="field">
                <label htmlFor="pf-last">Last name</label>
                <input id="pf-last" className="input" value={profile.last} onChange={upd("last")} readOnly={live} autoComplete="family-name" />
              </div>
              <div className="field">
                <label htmlFor="pf-email">Email</label>
                <input id="pf-email" type="email" className="input" value={profile.email} onChange={upd("email")} readOnly={live} autoComplete="email" />
              </div>
              <div className="field">
                <label htmlFor="pf-phone">Mobile phone</label>
                <input id="pf-phone" type="tel" className="input mono" value={profile.phone} onChange={upd("phone")} readOnly={live} autoComplete="tel" />
                <span className="hint">Changing it requires a new verification code.</span>
              </div>
              <div className="field span-2">
                <label htmlFor="pf-addr">Mailing address</label>
                <input id="pf-addr" className="input" value={profile.address} onChange={upd("address")} readOnly={live} autoComplete="street-address" />
              </div>
            </div>
            <div className={st.formFoot}>
              {saved && (
                <span className={st.saved} role="status">
                  <Icon name="check" size={14} /> Changes saved
                </span>
              )}
              {live ? (
                <span className="small">To change these, send your specialist a message.</span>
              ) : (
                <button className="btn btn-primary btn-sm" type="submit">
                  Save changes
                </button>
              )}
            </div>
          </form>
        </section>

        {/* security */}
        <section className={`${a.card} ${st.sec}`} aria-labelledby="s-sec">
          <div className={st.secHead}>
            <h3 id="s-sec" className="h4">Sign-in and security</h3>
            <p className="small">Every sign-in needs your password and a code texted to your phone.</p>
          </div>
          <div className={st.secBody}>
            <div className={st.row}>
              <span className={st.rowIc}><Icon name="phone" /></span>
              <div>
                <b>Verified phone</b>
                <small className="mono">{taxpayer.phoneMasked}</small>
              </div>
              <span className="chip chip-mint">{p.phoneVerified || p.signedIn ? "Verified" : "Not verified"}</span>
            </div>
            <div className={st.row}>
              <span className={st.rowIc}><Icon name="shieldCheck" /></span>
              <div>
                <b>Two-step verification</b>
                <small>Text message code at every sign-in. Required to protect your tax data.</small>
              </div>
              <span className="chip chip-mint">On</span>
            </div>
            <div className={st.row}>
              <span className={st.rowIc}><Icon name="lock" /></span>
              <div>
                <b>Password</b>
                <small>Last changed Dec 2, 2026</small>
              </div>
              <button className="btn btn-secondary btn-sm">Change</button>
            </div>
          </div>
        </section>

        {/* notifications */}
        <section className={`${a.card} ${st.sec}`} aria-labelledby="s-notif">
          <div className={st.secHead}>
            <h3 id="s-notif" className="h4">Notifications</h3>
            <p className="small">We only text about your case. Message and data rates may apply.</p>
          </div>
          <div className={st.secBody}>
            <div className={st.prefHead} aria-hidden="true">
              <span />
              <span>Text</span>
              <span>Email</span>
            </div>
            {PREFS.map((x) => (
              <div key={x.id} className={st.pref}>
                <div>
                  <b>{x.t}</b>
                  <small>{x.s}</small>
                </div>
                <Switch label={`${x.t} by text`} on={prefs[`${x.id}.sms`]} onChange={(v) => setPrefs((q) => ({ ...q, [`${x.id}.sms`]: v }))} />
                <Switch label={`${x.t} by email`} on={prefs[`${x.id}.email`]} onChange={(v) => setPrefs((q) => ({ ...q, [`${x.id}.email`]: v }))} />
              </div>
            ))}
          </div>
        </section>

        {/* authorization */}
        <section className={`${a.card} ${st.sec}`} aria-labelledby="s-8821">
          <div className={st.secHead}>
            <h3 id="s-8821" className="h4">IRS authorization (Form 8821)</h3>
            <p className="small">Read-only. It lets us receive your transcripts, nothing else.</p>
          </div>
          <div className={st.secBody}>
            {!signed ? (
              <div className={st.row}>
                <span className={st.rowIc}><Icon name="doc" /></span>
                <div>
                  <b>Not signed yet</b>
                  <small>Sign Form 8821 so we can request your IRS transcripts.</small>
                </div>
                <Link href="/start" className="btn btn-primary btn-sm">Sign now</Link>
              </div>
            ) : revoke === "done" ? (
              <div className={st.revoked} role="status">
                <span className="chip chip-neutral">Revoked</span>
                <p>
                  We&apos;ll send your revocation to the IRS today and stop requesting your records. Your existing report stays in your account. To
                  give access again, sign a new Form 8821.
                </p>
                <Link href="/start" className="btn btn-secondary btn-sm" style={{ marginTop: 14 }}>
                  Sign a new Form 8821
                </Link>
              </div>
            ) : (
              <>
                <dl className={st.auth}>
                  <div><dt>Status</dt><dd><span className="chip chip-mint">{p.stage === "resign" ? "Needs re-signing" : "Active"}</span></dd></div>
                  <div><dt>Signed</dt><dd className="mono">{signedOn}</dd></div>
                  <div><dt>Covers</dt><dd>Income tax, 2015 to 2024</dd></div>
                  <div><dt>Recipient</dt><dd>FreeTaxHistory, CAF on file</dd></div>
                </dl>
                {revoke === "idle" ? (
                  <button className={`btn btn-secondary btn-sm ${st.revokeBtn}`} onClick={() => setRevoke("confirm")}>
                    <Icon name="revoke" /> Revoke Form 8821
                  </button>
                ) : (
                  <div className={st.confirm} role="alertdialog" aria-labelledby="rv-h" aria-describedby="rv-d">
                    <b id="rv-h">Revoke your authorization?</b>
                    <p id="rv-d">
                      We&apos;ll stop receiving IRS transcripts for you.{" "}
                      {p.stage === "ready"
                        ? "Your report stays available, but it won't be updated."
                        : "Your report can't be finished until you sign again."}
                    </p>
                    <div className="btn-row" style={{ marginTop: 14 }}>
                      <button className="btn btn-danger btn-sm" onClick={confirmRevoke}>
                        Yes, revoke it
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setRevoke("idle")} autoFocus>
                        Keep it
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* payments */}
        <section className={`${a.card} ${st.sec}`} aria-labelledby="s-pay">
          <div className={st.secHead}>
            <h3 id="s-pay" className="h4">Payments</h3>
            <p className="small">Receipts for anything you&apos;ve paid. The free report never costs anything.</p>
          </div>
          <div className={st.secBody}>
            {p.purchase ? (
              <div className={st.row}>
                <span className={st.rowIc}><Icon name="card" /></span>
                <div>
                  <b>{p.purchase.plan === "expedite" ? OFFER.expedite.name : OFFER.unlock.name}</b>
                  <small>
                    <span className="mono">{fmtDate(p.purchase.paidAt.slice(0, 10), "short")}</span>
                    {p.purchase.cardLast4 && (
                      <>
                        {" "}· Card ending <span className="mono">{p.purchase.cardLast4}</span>
                      </>
                    )}{" "}
                    · Receipt <span className="mono">{p.purchase.receiptId}</span>
                  </small>
                </div>
                <span className={`mono ${st.amt}`}>{usd(p.purchase.amount)}</span>
              </div>
            ) : (
              <div className={st.row}>
                <span className={st.rowIc}><Icon name="card" /></span>
                <div>
                  <b>No payments</b>
                  <small>You haven&apos;t been charged for anything.</small>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className={`${a.card} ${st.sec}`} aria-labelledby="s-out">
          <div className={st.secHead}>
            <h3 id="s-out" className="h4">Sign out</h3>
            <p className="small">Signs you out on this device, or on every device you&apos;ve used.</p>
          </div>
          <div className={st.secBody}>
            <div className="btn-row">
              <button className="btn btn-secondary" onClick={signOut}>
                <Icon name="logout" /> Sign out
              </button>
              <button className="btn btn-quiet" onClick={signOutEverywhere}>
                Sign out everywhere
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
