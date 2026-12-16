import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import ContactForm from "./_components/ContactForm";
import s from "./contact.module.css";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {

  return (
    <>
      <PageHero
        tone="light"
        eyebrow="Contact"
        title="Talk to a real person"
        lede="Questions about your report, your Form 8821, or what to do next? Call, write, or ask us to call you back. We answer in plain English."
      />
      <main>
        <section className={s.section}>
          <div className={`wrap ${s.grid}`}>
            <div className={s.side}>
              <div className={s.phoneBlock}>
                <span className="tile-label">Call us</span>
                <a href="tel:+18885550142" className={s.phone}>
                  (888) 555-0142
                </a>
                <div className={s.hours}>
                  <span className="chip chip-mint">
                    <Icon name="clock" /> Mon–Fri, 8am–8pm ET
                  </span>
                </div>
                <p className="small">A person answers — not a phone tree. If you already have an account, have your case ID handy.</p>
              </div>

              <ul className={s.methods}>
                <li>
                  <span className={s.mIc}>
                    <Icon name="mail" size={18} />
                  </span>
                  <div>
                    <b>Email</b>
                    <a href="mailto:support@freetaxhistory.com">support@freetaxhistory.com</a>
                    <p>Replies within one business day.</p>
                  </div>
                </li>
                <li>
                  <span className={s.mIc}>
                    <Icon name="chat" size={18} />
                  </span>
                  <div>
                    <b>Already have a report?</b>
                    <Link href="/login">Sign in to see your report</Link>
                    <p>Your report names the enrolled agent who reviewed it.</p>
                  </div>
                </li>
                <li>
                  <span className={s.mIc}>
                    <Icon name="building" size={18} />
                  </span>
                  <div>
                    <b>Mail</b>
                    <address>
                      1810 E Sahara Ave, Suite 334
                      <br />
                      Las Vegas, NV 89104
                    </address>
                  </div>
                </li>
              </ul>

              <div className={`notice notice-blue ${s.irs}`}>
                <Icon name="info" />
                <span>
                  <b>We are not the IRS.</b> FreeTaxHistory is a private company. To reach the IRS directly about your account, call the IRS
                  at <span className="mono" style={{ whiteSpace: "nowrap" }}>800-829-1040</span>. We will never call you demanding immediate payment or ask you to pay with
                  gift cards.
                </span>
              </div>
            </div>

            <ContactForm />
          </div>
        </section>

        <section className="section-sm surface-canvas">
          <div className={`wrap ${s.shortcuts}`}>
            <h2 className="h3">You might find the answer faster here</h2>
            <div className={s.scGrid}>
              <Link href="/faq" className={s.sc}>
                <b>FAQ</b>
                <span>Is it really free? What does Form 8821 allow? How long does it take?</span>
                <Icon name="arrow" />
              </Link>
              <Link href="/how-it-works" className={s.sc}>
                <b>How it works</b>
                <span>The three steps, from sign-up to your finished report.</span>
                <Icon name="arrow" />
              </Link>
              <Link href="/security" className={s.sc}>
                <b>Security</b>
                <span>How we protect your SSN and your transcripts.</span>
                <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
