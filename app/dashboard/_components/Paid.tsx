/**
 * $89 product building blocks: the unlock panel, the strategy meeting card
 * and the collections-hold status. Pure (no hooks); callers pass proto state.
 */
import Link from "next/link";
import Icon from "@/app/ui/Icon";
import { OFFER, specialist, taxpayer, fmtDate } from "@/app/lib/sample";
import type { Consult, Purchase } from "@/app/lib/proto";
import p from "./paid.module.css";

export const UNLOCK_HREF = "/checkout?plan=unlock";

/** The one unlock call to action. `compact` drops the includes list. */
export function UnlockPanel({ compact = false, dark = false, id }: { compact?: boolean; dark?: boolean; id?: string }) {
  return (
    <div id={id} className={`${p.unlock} ${dark ? p.unlockDark : ""} ${compact ? p.unlockCompact : ""}`}>
      <div className={p.unlockMain}>
        <span className={p.lockIc}>
          <Icon name="lock" size={18} />
        </span>
        <div>
          <h3 className={p.unlockH}>{OFFER.unlock.headline}</h3>
          <p className={p.unlockSub}>
            {compact
              ? "Every year in detail, your notices and options, plus a strategy meeting with a tax specialist."
              : "Your free report shows where you stand. The full report shows why, and what to do next."}
          </p>
        </div>
      </div>
      {!compact && (
        <ul className={p.incl}>
          {OFFER.unlock.includes.map((x) => (
            <li key={x}>
              <Icon name="check" size={15} />
              {x}
            </li>
          ))}
        </ul>
      )}
      <div className={p.unlockAct}>
        <Link href={UNLOCK_HREF} className="btn btn-primary">
          Unlock for {OFFER.priceLabel} <Icon name="arrow" />
        </Link>
        <p className="fine">{OFFER.unlockFine}</p>
      </div>
    </div>
  );
}

const dayLabel = (iso: string) =>
  new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Strategy meeting: booked details, or a link to /book. */
export function MeetingCard({ consult, wide = false, phone = taxpayer.phone }: { consult: Consult | null; wide?: boolean; phone?: string }) {
  const className = wide ? p.wide : "";
  if (consult)
    return (
      <section className={`${p.card} ${className}`} aria-labelledby="meet-h">
        <div className={p.meetTop}>
          <span className={p.okIc}>
            <Icon name="calendar" size={18} />
          </span>
          <div>
            <h3 id="meet-h" className={p.cardH}>
              Your strategy meeting
            </h3>
            <p className={p.cardSub}>We sent a confirmation by text and email.</p>
          </div>
          <span className="chip chip-mint">Booked</span>
        </div>
        <dl className={p.meet}>
          <div>
            <dt>When</dt>
            <dd>
              {dayLabel(consult.date)}, {consult.time}
            </dd>
          </div>
          <div>
            <dt>With</dt>
            <dd>{consult.specialist || `${specialist.name}, ${specialist.title}`}</dd>
          </div>
          <div>
            <dt>How</dt>
            <dd>
              Phone call to <span className="mono">{phone}</span>
            </dd>
          </div>
        </dl>
        <div className={`btn-row ${p.meetActs}`}>
          <Link href="/book" className="btn btn-secondary btn-sm">
            Change time
          </Link>
          <Link href="/dashboard/messages" className="btn btn-quiet btn-sm">
            Message {specialist.name.split(" ")[0]}
          </Link>
        </div>
      </section>
    );

  return (
    <section className={`${p.card} ${className}`} aria-labelledby="meet-h">
      <div className={p.meetTop}>
        <span className={p.blueIc}>
          <Icon name="calendar" size={18} />
        </span>
        <div>
          <h3 id="meet-h" className={p.cardH}>
            Book your strategy meeting
          </h3>
          <p className={p.cardSub}>
            Included with your purchase. 30 minutes by phone with {specialist.name}, {specialist.title}, to go through your report and plan next
            steps.
          </p>
        </div>
      </div>
      <Link href="/book" className={`btn btn-primary ${p.meetBtn}`}>
        Choose a time <Icon name="arrow" />
      </Link>
    </section>
  );
}

/** Expedited case banner with the collections hold request status. */
export function ExpeditedBanner({ purchase, hold }: { purchase: Purchase; hold: null | "requested" | "confirmed" }) {
  const confirmed = hold === "confirmed";
  return (
    <section className={`tile-dark ${p.exp}`} aria-labelledby="exp-h">
      <div className={p.expTop}>
        <span className="chip chip-sky-d">
          <Icon name="bolt" /> Expedited
        </span>
        <span className={p.expPaid}>
          Paid {fmtDate(purchase.paidAt.slice(0, 10), "short")} · <span className="mono">{purchase.receiptId}</span>
        </span>
      </div>
      <h3 id="exp-h" className={p.expH}>
        {confirmed ? "The IRS confirmed a temporary collections hold" : "Your collections hold request is in progress"}
      </h3>
      <div className={p.holdRow}>
        <div className={p.holdStat}>
          <small>Collections hold</small>
          <b className={confirmed ? p.holdOk : p.holdPend}>{confirmed ? "Confirmed by the IRS" : "Requested"}</b>
        </div>
        <p className={p.holdText}>
          {confirmed
            ? `${specialist.name} will tell you how long the hold lasts and what the IRS needs from you while it is in place. The IRS can end a hold early, so keep an eye on your messages.`
            : `${specialist.name}, ${specialist.title}, is preparing a request for a temporary pause on IRS collection activity. The IRS decides whether to grant it and for how long. Acting for you requires a separate authorization (Form 2848, power of attorney); he will walk you through it and confirm here once the IRS responds.`}
        </p>
      </div>
      <p className={p.expFine}>Your 8821 stays read-only. Your full report unlocks automatically when your transcripts are in.</p>
    </section>
  );
}
