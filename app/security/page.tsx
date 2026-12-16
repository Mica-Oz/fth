import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import { taxpayer } from "@/app/lib/sample";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Security — FreeTaxHistory",
  description: "How FreeTaxHistory protects your information: encryption, SSN masking, two-step sign-in, read-only IRS access, and how to revoke Form 8821.",
};

const ACCESS = [
  { who: "You", sees: "Everything in your account and report", why: "It's yours", tone: "chip-mint" },
  { who: "Report reviewer (enrolled agent)", sees: "Your transcripts and report", why: "To check figures and write your summary", tone: "chip-filed" },
  { who: "Support team", sees: "Contact details and request status; SSN masked", why: "To help when you contact us", tone: "chip-filed" },
  { who: "Legal Tax Defense specialist", sees: "Your report and financial details", why: "Only if you ask for resolution help", tone: "chip-neutral" },
  { who: "Advertisers or data brokers", sees: "Nothing", why: "We don't sell or share your data for marketing", tone: "chip-unfiled" },
];

export default function Security() {
  return (
    <>
      <PageHero
        eyebrow="Security and privacy"
        title={
          <>
            Your tax record is sensitive. <span className="grad-text">We treat it that way.</span>
          </>
        }
        lede="What we protect, how we protect it, who can see it, and how to take back access whenever you want. No jargon, no vague promises."
      />

      <main>
        {/* ───────── Protections, with real UI ───────── */}
        <section className="section" style={{ paddingTop: 40 }}>
          <div className="wrap">
            <div className={s.prot}>
              <article className={`tile ${s.pBig}`}>
                <div className={s.pIc}><Icon name="lock" size={20} /></div>
                <h2 className="h3">Encrypted in transit and at rest</h2>
                <p className="tile-text">
                  Everything you send us travels over TLS. Stored data — your details, signed form and report — is encrypted at rest with
                  256-bit AES. Your report download link expires within a minute of being issued.
                </p>
                <div className={s.lockRow} aria-hidden="true">
                  <span className={s.lockNode}><Icon name="user" /> Your browser</span>
                  <span className={s.lockLine}><i><Icon name="lock" size={12} /> TLS</i></span>
                  <span className={s.lockNode}><Icon name="shield" /> FreeTaxHistory</span>
                  <span className={s.lockLine}><i><Icon name="lock" size={12} /> AES-256</i></span>
                  <span className={s.lockNode}><Icon name="folder" /> Storage</span>
                </div>
              </article>

              <article className={`tile ${s.pSmall}`}>
                <div className={s.pIc}><Icon name="eyeOff" size={20} /></div>
                <h2 className="h3">Your SSN, masked</h2>
                <p className="tile-text">Once entered, it&apos;s shown only as the last four digits — to you and to our staff.</p>
                <div className={s.ssn} aria-hidden="true">
                  <span className="label">Social Security number</span>
                  <div className={s.ssnField}>
                    <span className="mono">•••–••–{taxpayer.ssnLast4}</span>
                    <Icon name="lock" />
                  </div>
                </div>
              </article>

              <article className={`tile ${s.pSmall}`}>
                <div className={s.pIc}><Icon name="phone" size={20} /></div>
                <h2 className="h3">Two-step sign-in</h2>
                <p className="tile-text">A password and a one-time code to your phone, every session. Sessions expire after an hour.</p>
                <div className={s.code} aria-hidden="true">
                  <i>4</i><i>8</i><i>1</i><i>2</i><i>0</i><i>6</i>
                </div>
              </article>

              <article className={`tile tile-mint ${s.pBig}`}>
                <div className={`${s.pIc} ${s.pIcMint}`}><Icon name="eye" size={20} /></div>
                <h2 className="h3">Read-only access to the IRS</h2>
                <p className="tile-text">
                  Form 8821 lets us <b>receive</b> your transcripts. It can&apos;t be used to file returns, move money, receive refunds or
                  speak for you. If you later want representation, that&apos;s a separate form (2848) you&apos;d sign knowingly.
                </p>
                <div className={s.scope}>
                  <span className="chip chip-mint"><Icon name="check" /> View transcripts</span>
                  <span className="chip chip-neutral"><Icon name="close" /> File returns</span>
                  <span className="chip chip-neutral"><Icon name="close" /> Make payments</span>
                  <span className="chip chip-neutral"><Icon name="close" /> Represent you</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ───────── Who can see your data ───────── */}
        <section className="section surface-canvas">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Access</span>
                <h2 className="h1">Who can see your data</h2>
              </div>
              <p>
                Access is limited by role. Anyone outside FreeTaxHistory only sees your information if you ask for the service
                they provide.
              </p>
            </div>
            <div className={`tile ${s.tableTile}`}>
              <div className="table-scroll">
                <table className={`table ${s.table}`}>
                  <thead>
                    <tr><th>Who</th><th>What they can see</th><th>Why</th></tr>
                  </thead>
                  <tbody>
                    {ACCESS.map((r) => (
                      <tr key={r.who}>
                        <td><span className={`chip ${r.tone}`}>{r.who}</span></td>
                        <td data-label="Can see">{r.sees}</td>
                        <td data-label="Why">{r.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Midnight spotlight: revocation ───────── */}
        <section id="revoke" className={`on-dark ${s.spot}`}>
          <div className="glow glow-center" />
          <div className={`wrap ${s.spotIn}`}>
            <div className={s.spotHead}>
              <span className="eyebrow">You stay in control</span>
              <h2 className="h1">Revoke access, any time</h2>
              <p className="lede" style={{ marginTop: 18 }}>
                Your Form 8821 stays on file with the IRS until it&apos;s revoked or replaced. Taking it back doesn&apos;t cost anything and
                doesn&apos;t need a reason.
              </p>
            </div>
            <div className={s.ways}>
              <div className={`glass ${s.way}`}>
                <span className="chip chip-sky-d">Easiest</span>
                <h3 className="h3">Ask us to withdraw it</h3>
                <p>
                  Contact support and say you want your 8821 withdrawn. We send the IRS a withdrawal for the years on file and confirm
                  in your dashboard when it&apos;s done.
                </p>
              </div>
              <div className={`glass ${s.way}`}>
                <span className="chip chip-blue-d">Do it yourself</span>
                <h3 className="h3">Revoke it with the IRS directly</h3>
                <ol className={s.revSteps}>
                  <li><span>Get a copy of the signed 8821 — it&apos;s in your Documents.</span></li>
                  <li><span>Write <b className="mono">REVOKE</b> across the top of the first page.</span></li>
                  <li><span>Sign and date it below that.</span></li>
                  <li><span>Fax or mail it to the IRS unit where the original was filed.</span></li>
                </ol>
                <p className="fine" style={{ marginTop: 14 }}>
                  No copy? Send the IRS a signed statement revoking the authorization, listing the name and address of the designee.
                  The IRS Form 8821 instructions describe both methods.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Retention + report a concern ───────── */}
        <section className="section">
          <div className={`wrap ${s.tail}`}>
            <div>
              <span className="eyebrow">Retention</span>
              <h2 className="h2">How long we keep it</h2>
              <ul className={s.ret}>
                <li>
                  <b>While your account is open</b>
                  <span>Your report and documents stay available so you can come back to them.</span>
                </li>
                <li>
                  <b>When you close your account</b>
                  <span>We delete your report and personal details, except records we&apos;re legally required to keep.</span>
                </li>
                <li>
                  <b>Records we must keep</b>
                  <span>Signed authorizations and related records are kept only as long as tax and professional rules require, and then deleted.</span>
                </li>
              </ul>
              <p className="small" style={{ marginTop: 18 }}>
                Full details are in our <Link href="/privacy" className="accent">privacy policy</Link>.
              </p>
            </div>
            <div className={`tile ${s.concern}`}>
              <div className={s.pIc}><Icon name="alert" size={20} /></div>
              <h2 className="h3">Report a security concern</h2>
              <p className="tile-text">
                Think you&apos;ve found a vulnerability, or seen something suspicious in your account? Tell us and we&apos;ll look into it
                straight away.
              </p>
              <div className={s.contact}>
                <a href="mailto:support@freetaxhistory.com?subject=Security%20concern">
                  <Icon name="mail" /> support@freetaxhistory.com
                </a>
                <a href="tel:8885550142">
                  <Icon name="phone" /> (888) 555-0142
                </a>
              </div>
              <div className="notice notice-amber" style={{ marginTop: 20 }}>
                <Icon name="alert" />
                <span>
                  We will never call, text or email asking for your sign-in code or full SSN. If someone does, it isn&apos;t us — please
                  report it.
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
