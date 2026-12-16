import type { Metadata } from "next";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import PartnerForm from "./_components/PartnerForm";
import s from "./partnerships.module.css";

export const metadata: Metadata = {
  title: "Partnerships",
  description: "Partner with FreeTaxHistory: CPAs, financial advisors and attorneys who want a clear, read-only view of a client's IRS record.",
};

const WHO = [
  {
    icon: "doc",
    title: "CPAs and tax preparers",
    text: "Your client mentions an old balance or a letter from the IRS. Send them a free report instead of chasing transcripts yourself — then decide together who handles what.",
    fit: "Keep your client relationship",
  },
  {
    icon: "chart",
    title: "Financial advisors",
    text: "An unresolved tax debt can undo a financial plan. A report shows the full liability, penalties and collection deadlines before you build around it.",
    fit: "See the real liability",
  },
  {
    icon: "scale",
    title: "Attorneys",
    text: "When a client's problem turns out to be an IRS balance, a report gives you the full record — every year, filed or not — before you advise on next steps.",
    fit: "Start from the real record",
  },
];

const STEPS = [
  { t: "You introduce us", d: "Point your client to FreeTaxHistory, or send us their name and email with their permission." },
  { t: "They sign up", d: "Your client verifies their identity and e-signs a read-only Form 8821. It takes about five minutes." },
  { t: "Report in 3–5 days", d: "We request the transcripts, an enrolled agent reviews them, and the client gets their report." },
  { t: "You stay in the loop", d: "With your client's consent, we keep you updated on their request and share the finished report." },
];

export default function PartnershipsPage() {
  return (
    <>
      <PageHero
        eyebrow="Partnerships"
        title={
          <>
            Help your clients see their <span className="grad-text">whole IRS record</span>
          </>
        }
        lede="Tax industry professionals are always welcome to talk to us about partnering. We're growing, and we work with CPAs, financial advisors and attorneys whose clients deal with the IRS."
      >
        <div className="btn-row">
          <a href="#partner-form" className="btn btn-primary btn-lg">
            Become a partner <Icon name="arrow" />
          </a>
          <a href="mailto:info@freetaxhistory.com" className="btn btn-ghost btn-lg">
            info@freetaxhistory.com
          </a>
        </div>
      </PageHero>

      <main>
        <section className={`section ${s.whoSec}`}>
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Who we partner with</span>
                <h2 className="h1">Three kinds of partners, one shared client</h2>
              </div>
              <p>Each partnership is set up individually. Here&apos;s where we tend to fit.</p>
            </div>
            <div className={s.who}>
              {WHO.map((w) => (
                <div key={w.title} className={`tile ${s.whoCard}`}>
                  <span className={s.whoIc}>
                    <Icon name={w.icon} size={20} />
                  </span>
                  <h3 className="h3">{w.title}</h3>
                  <p className="body">{w.text}</p>
                  <span className="chip chip-mint">{w.fit}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section surface-mint">
          <div className={`wrap ${s.how}`}>
            <div>
              <span className="eyebrow">How a referral works</span>
              <h2 className="h1">You introduce. We do the paperwork.</h2>
              <ol className={s.steps}>
                {STEPS.map((st, i) => (
                  <li key={st.t}>
                    <span className={s.stepN}>{i + 1}</span>
                    <div>
                      <b>{st.t}</b>
                      <p>{st.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className={s.frag} aria-hidden="true">
              <div className={`tile ${s.fragCard}`}>
                <div className={s.fragHead}>
                  <span className="tile-label">Referred clients</span>
                  <span className="chip chip-neutral">Example</span>
                </div>
                <div className={s.fragRows}>
                  <div>
                    <span className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>DW</span>
                    <span className={s.fragName}>D. Whitfield</span>
                    <span className="chip chip-filed">Report ready</span>
                  </div>
                  <div>
                    <span className="avatar" style={{ width: 30, height: 30, fontSize: 11, background: "var(--teal)" }}>RM</span>
                    <span className={s.fragName}>R. Morales</span>
                    <span className="chip chip-mint">Transcripts received</span>
                  </div>
                  <div>
                    <span className="avatar" style={{ width: 30, height: 30, fontSize: 11, background: "var(--ink-3)" }}>JP</span>
                    <span className={s.fragName}>J. Patel</span>
                    <span className="chip chip-amber">Waiting on signature</span>
                  </div>
                </div>
                <div className={s.fragFoot}>
                  <span>Status updates shared with client consent</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="partner-form" style={{ scrollMarginTop: 24 }}>
          <div className={`wrap ${s.contact}`}>
            <div>
              <span className="eyebrow">Get in touch</span>
              <h2 className="h1">Let&apos;s talk about your clients</h2>
              <p className="lede" style={{ marginTop: 20 }}>
                Tell us a little about your practice. We&apos;ll follow up to understand how you work and whether a partnership makes sense
                for both sides.
              </p>
              <ul className={s.facts}>
                <li>
                  <Icon name="shieldCheck" size={18} />
                  <span>Your clients&apos; reports are always free to them.</span>
                </li>
                <li>
                  <Icon name="lock" size={18} />
                  <span>We only share client information with their consent.</span>
                </li>
                <li>
                  <Icon name="info" size={18} />
                  <span>
                    Resolution services are provided by Legal Tax Defense.
                  </span>
                </li>
              </ul>
            </div>
            <PartnerForm />
          </div>
        </section>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
