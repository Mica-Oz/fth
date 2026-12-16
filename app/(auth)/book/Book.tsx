"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/app/ui/Icon";
import type { ProtoState } from "@/app/lib/proto";
import { useFth, type Availability } from "@/app/lib/fth";
import { protoAvailability } from "@/app/lib/fth/proto-impl";
import { OFFER, specialist, taxpayer } from "@/app/lib/sample";
import AuthShell, { Assurances, Field, StripLine, Timeline } from "../_components/AuthShell";
import { formatPhone, loadDraft, SIGNUP_KEY, type SignupDraft } from "../_components/format";
import auth from "../_components/auth.module.css";
import f from "../_components/funnel.module.css";

const parse = (day: string) => new Date(`${day}T12:00:00`);
const fmtDay = (day: string, opts: Intl.DateTimeFormatOptions) => parse(day).toLocaleDateString("en-US", opts);
const longDay = (day: string) => fmtDay(day, { weekday: "long", month: "long", day: "numeric" });

function to24(t: string) {
  const [, hh, mm, ap] = /(\d+):(\d+) (AM|PM)/.exec(t) ?? [];
  let h = Number(hh) % 12;
  if (ap === "PM") h += 12;
  return `${String(h).padStart(2, "0")}${mm}00`;
}

function downloadIcs(day: string, time: string) {
  const start = to24(time.replace(" CT", ""));
  const endH = String(Number(start.slice(0, 2)) + (start.slice(2, 4) === "30" ? 1 : 0)).padStart(2, "0");
  const end = `${endH}${start.slice(2, 4) === "30" ? "00" : "30"}00`;
  const d = day.replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FreeTaxHistory//Prototype//EN",
    "BEGIN:VEVENT",
    `UID:${d}${start}@freetaxhistory.com`,
    `DTSTART;TZID=America/Chicago:${d}T${start}`,
    `DTEND;TZID=America/Chicago:${d}T${end}`,
    `SUMMARY:Strategy call with ${specialist.name}`,
    "DESCRIPTION:30-minute strategy call with your tax specialist (prototype booking).",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "strategy-call.ics";
  a.click();
  URL.revokeObjectURL(url);
}

const DEMO_PURCHASE = { plan: "expedite" as const, amount: 89, paidAt: new Date().toISOString(), cardLast4: "4242", receiptId: "FTH-R-10482" };

export default function Book() {
  const proto = useFth();
  const live = proto.mode === "live";
  const [avail, setAvail] = useState<Availability | null>(null);
  const [availError, setAvailError] = useState("");
  const [bookError, setBookError] = useState("");
  const [saving, setSaving] = useState(false);
  const days = useMemo(() => avail?.days ?? [], [avail]);
  const slotsFor = (d: string | null) => (avail && d ? avail.slots.filter((x) => x.day === d) : []);
  const slotAt = (d: string | null, t: string | null) => slotsFor(d).find((x) => x.label === t && !x.off);
  const [fromCheckout, setFromCheckout] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [method, setMethod] = useState<"phone" | "video">("phone");
  // restore the saved call type after a reload
  useEffect(() => {
    if (proto.consult?.method) setMethod(proto.consult.method);
  }, [proto.consult?.method]);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [phoneErr, setPhoneErr] = useState<string | undefined>();
  const [editing, setEditing] = useState(false);
  const [justBooked, setJustBooked] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  // ?from=checkout shows the receipt banner. ?demo=unpaid|paid|booked previews each state (prototype only).
  useEffect(() => {
    if (!proto.ready) return;
    const q = new URLSearchParams(window.location.search);
    setFromCheckout(q.get("from") === "checkout");
    const demo = q.get("demo");
    const patch: Partial<ProtoState> | null =
      demo === "unpaid"
        ? { purchase: null, consult: null, hold: null }
        : demo === "paid"
          ? { purchase: DEMO_PURCHASE, consult: null, hold: "requested" }
          : demo === "booked"
            ? { purchase: DEMO_PURCHASE, hold: "requested", consult: { date: protoAvailability().days[2], time: "11:00 AM CT", specialist: specialist.name } }
            : null;
    if (patch) proto.demo?.set(patch);
    const su = loadDraft<SignupDraft>(SIGNUP_KEY);
    setPhone(formatPhone(su.phone || proto.user.phone || taxpayer.phone));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proto.ready]);

  // open slots: Resolve Core in live mode, a deterministic stand-in in the prototype
  const paidNow = !!proto.purchase;
  useEffect(() => {
    if (!proto.ready || !paidNow || avail) return;
    void proto.availability().then((r) => {
      if (!r.ok) return setAvailError(r.error);
      setAvail(r.availability);
      setDay((cur) => cur ?? r.availability.days[0] ?? null);
    });
  }, [proto, paidNow, avail]);

  const confirm = async () => {
    const slot = slotAt(day, time);
    if (!day || !time || !slot) return;
    if (method === "phone" && phone.replace(/\D/g, "").length !== 10) {
      setPhoneErr("Enter a 10-digit phone number");
      return;
    }
    setSaving(true);
    setBookError("");
    const r = await proto.book({ start: slot.start, specialistId: slot.specialistId, method, day, label: time });
    setSaving(false);
    if (!r.ok) {
      setBookError(r.error);
      if (r.code === "slot_unavailable") {
        setTime(null);
        setAvail(null); // reload open times
      }
      return;
    }
    setEditing(false);
    setJustBooked(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const paid = !!proto.purchase;
  const c = proto.consult;
  const showPicker = paid && (!c || editing);

  const aside = (
    <>
      <h2 className={auth.asideTitle}>{paid ? "Talk it through with a specialist" : "Strategy calls come with the $89 plan"}</h2>
      <p className={auth.asideLede}>
        Thirty minutes, by phone or video. Bring any IRS letters you have. Your specialist will already have your intake answers.
      </p>
      <div className={auth.asideBlock}>
        <div className={auth.asideLabel}>On the call</div>
        <Timeline
          items={[
            { state: "next", title: "Where you stand", detail: "What you owe, which years, and any notices." },
            { state: "next", title: "Your options", detail: "Payment plans, settlements, penalty relief — what may fit." },
            {
              state: "next",
              title: proto.purchase?.plan === "expedite" ? "Your hold request" : "Next steps",
              detail:
                proto.purchase?.plan === "expedite"
                  ? "Form 2848 so they can contact the IRS for you, and the temporary hold request."
                  : "What happens next, and anything you need to send.",
            },
          ]}
        />
      </div>
      <Assurances
        items={[
          { icon: "clock", text: "All times are Central Time." },
          { icon: "calendar", text: "Reschedule or cancel any time from this page." },
        ]}
      />
    </>
  );

  const strip = <StripLine title={c && !editing ? "Your strategy call" : "Book your strategy call"} note="30 minutes · phone or video · Central Time" />;

  if (!proto.ready) return <AuthShell wide aside={aside} strip={strip}>{null}</AuthShell>;

  return (
    <AuthShell wide aside={aside} strip={strip}>
      {fromCheckout && proto.purchase && !justBooked && (
        <div className={`notice notice-mint ${f.banner}`} role="status">
          <Icon name="check" />
          <span>
            <b>Payment received.</b> ${proto.purchase.amount.toFixed(2)}
            {proto.purchase.cardLast4 ? ` on card ending ${proto.purchase.cardLast4}` : ""} · receipt{" "}
            <span className="mono">{proto.purchase.receiptId}</span>.{live ? " Now pick a time for your strategy call." : " Prototype — no card was charged."}
          </span>
        </div>
      )}

      {!paid ? (
        <div className={f.gate}>
          <div className={f.markBlue}>
            <Icon name="calendar" size={24} />
          </div>
          <div className={f.head}>
            <h1>Book a strategy call with a tax specialist</h1>
            <p>
              Strategy calls are part of the {OFFER.priceLabel} plan. It also unlocks every year of your report in full. Your free report stays
              free either way.
            </p>
          </div>
          <ul className={f.checks}>
            {OFFER.unlock.includes.map((t) => (
              <li key={t}>
                <Icon name="check" size={16} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className={f.payActions}>
            <Link href="/checkout?plan=unlock" className="btn btn-primary btn-lg">
              Unlock for {OFFER.priceLabel} <Icon name="arrow" />
            </Link>
            <Link href="/dashboard" className="btn btn-secondary btn-lg">
              Back to my dashboard
            </Link>
          </div>
          <p className={`fine ${f.fine}`}>{OFFER.unlockFine}</p>
        </div>
      ) : c && !editing ? (
        <div role={justBooked ? "status" : undefined}>
          <div className={f.markMint}>
            <Icon name="check" size={26} />
          </div>
          <div className={f.head}>
            <h1>{justBooked ? "You're booked" : "Your strategy call"}</h1>
            <p>
              {justBooked
                ? `We sent the details to your email and will text a reminder the day before.`
                : `${c.specialist} will ${method === "video" ? "send a video link" : "call you"} at the time below.`}
            </p>
          </div>
          <div className={f.booked}>
            <div className={f.bookedWhen}>{longDay(c.date)}</div>
            <div className={f.bookedSub}>
              <span className="mono">{c.time}</span> · 30 minutes · {method === "video" ? "Video call" : "Phone call"}
            </div>
            <div className={`${f.rows} ${f.bookedRows}`}>
              <div>
                <span>With</span>
                <b>
                  {c.specialist}, {specialist.title}
                </b>
              </div>
              <div>
                <span>{method === "video" ? "Link sent to" : "We'll call"}</span>
                <b className="mono">{method === "video" ? proto.user.email : phone || proto.user.phone}</b>
              </div>
              {proto.hold === "requested" && (
                <div>
                  <span>Collections hold</span>
                  <b>Request in progress</b>
                </div>
              )}
            </div>
            <div className="btn-row" style={{ marginTop: 20 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadIcs(c.date, c.time)}>
                <Icon name="calendar" size={15} /> Add to calendar (.ics)
              </button>
              <a
                className="btn btn-secondary btn-sm"
                target="_blank"
                rel="noreferrer"
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                  `Strategy call with ${c.specialist}`,
                )}&dates=${c.date.replace(/-/g, "")}T${to24(c.time.replace(" CT", ""))}/${c.date.replace(/-/g, "")}T${to24(c.time.replace(" CT", ""))}&ctz=America/Chicago`}
              >
                Google Calendar <Icon name="external" size={14} />
              </a>
            </div>
          </div>

          <div className={`btn-row ${f.bookedActions}`} style={{ marginTop: 28 }}>
            <Link href="/dashboard" className="btn btn-primary btn-lg">
              Go to my dashboard <Icon name="arrow" />
            </Link>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setDay(c.date);
                setTime(c.time.replace(" CT", ""));
                setEditing(true);
                setJustBooked(false);
              }}
            >
              Reschedule
            </button>
            {confirmCancel ? (
              <span className={f.secure} style={{ marginTop: 0 }}>
                Cancel this call?{" "}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={async () => {
                    const r = await proto.cancelBooking();
                    if (!r.ok) return setBookError(r.error);
                    setConfirmCancel(false);
                    setJustBooked(false);
                    setDay(avail?.days[0] ?? null);
                    setTime(null);
                    setAvail(null);
                  }}
                >
                  Yes, cancel
                </button>
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmCancel(false)}>
                  Keep it
                </button>
              </span>
            ) : (
              <button type="button" className="btn btn-quiet" style={{ color: "var(--ink-3)" }} onClick={() => setConfirmCancel(true)}>
                Cancel call
              </button>
            )}
          </div>
        </div>
      ) : showPicker ? (
        <>
          <div className={f.head}>
            <h1>{editing ? "Pick a new time" : "Book your strategy call"}</h1>
            <p>A 30-minute call to go over where you stand and what to do next. Pick whatever works for you.</p>
          </div>

          <div className={f.host}>
            <span className="avatar" aria-hidden="true">
              {specialist.initials}
            </span>
            <div className={f.hostText}>
              <b>{specialist.name}</b>
              <span>{specialist.title} · Legal Tax Defense</span>
            </div>
            <div className={f.hostMeta}>
              <span className="chip chip-neutral">Strategy call</span>
              <span className="chip chip-blue">30 min</span>
            </div>
          </div>

          <fieldset className={f.fs}>
            <legend className={f.legend}>
              Pick a day <small>Weekdays only</small>
            </legend>
            <div className={f.days}>
              {days.map((d) => (
                <label key={d} className={`${f.choice} ${f.day}`}>
                  <input
                    type="radio"
                    name="day"
                    value={d}
                    checked={day === d}
                    onChange={() => {
                      setDay(d);
                      if (time && !slotAt(d, time)) setTime(null);
                    }}
                    aria-label={longDay(d)}
                  />
                  <span>
                    <small>{fmtDay(d, { weekday: "short" })}</small>
                    <em>{fmtDay(d, { day: "numeric" })}</em>
                    <small>{fmtDay(d, { month: "short" })}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={f.fs}>
            <legend className={f.legend}>
              {day ? `Times on ${fmtDay(day, { weekday: "long", month: "short", day: "numeric" })}` : "Pick a time"} <small>Central Time (CT)</small>
            </legend>
            {availError ? (
              <p className="small" role="alert" style={{ color: "var(--rose-ink)" }}>
                {availError}
              </p>
            ) : !avail ? (
              <p className="small" style={{ color: "var(--ink-3)" }} aria-busy="true">
                Loading open times…
              </p>
            ) : day ? (
              <div className={f.slots}>
                {slotsFor(day).map(({ label: t, off = false }) => {
                  return (
                    <label key={t} className={`${f.choice} ${f.slot}`}>
                      <input
                        type="radio"
                        name="time"
                        value={t}
                        checked={time === t}
                        disabled={off}
                        onChange={() => setTime(t)}
                        aria-label={`${t} Central${off ? ", unavailable" : ""}`}
                      />
                      <span>{t}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="small" style={{ color: "var(--ink-3)" }}>
                Choose a day above to see open times.
              </p>
            )}
          </fieldset>

          <fieldset className={f.fs}>
            <legend className={f.legend}>How should we meet?</legend>
            <div className={f.methods}>
              {(
                [
                  ["phone", "phone", "Phone call", "We call you"],
                  ["video", "eye", "Video call", "We email you a link"],
                ] as const
              ).map(([id, icon, title, sub]) => (
                <label key={id} className={`${f.choice} ${f.method}`}>
                  <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} />
                  <span>
                    <Icon name={icon} size={18} />
                    <span>
                      <b>{title}</b>
                      <i>{sub}</i>
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={f.fs} style={{ marginTop: 28 }}>
            <div className={auth.stack}>
              {method === "phone" && (
                <Field id="bk-phone" label="Phone number" error={phoneErr} hint="The number your specialist will call.">
                  <input
                    id="bk-phone"
                    className="input mono"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    aria-invalid={phoneErr ? true : undefined}
                    aria-describedby={phoneErr ? "bk-phone-err" : "bk-phone-hint"}
                    onChange={(e) => {
                      setPhone(formatPhone(e.target.value));
                      setPhoneErr(undefined);
                    }}
                  />
                </Field>
              )}
              <Field id="bk-note" label="Anything we should know?" hint="Optional. For example, a letter you just received or a deadline.">
                <textarea
                  id="bk-note"
                  className="textarea"
                  rows={3}
                  style={{ minHeight: 96 }}
                  value={note}
                  aria-describedby="bk-note-hint"
                  onChange={(e) => setNote(e.target.value)}
                />
              </Field>
            </div>
          </div>

          {bookError && (
            <div className="notice notice-rose" role="alert" style={{ marginTop: 20 }}>
              <Icon name="alert" />
              <span>{bookError}</span>
            </div>
          )}

          <div className={f.confirmBar}>
            <p aria-live="polite">
              {day && time ? (
                <>
                  <b>{longDay(day)}</b> at <b className="mono">{time} CT</b>
                </>
              ) : (
                "Choose a day and time"
              )}
            </p>
            <div className="btn-row">
              {editing && (
                <button type="button" className="btn btn-secondary btn-lg" onClick={() => setEditing(false)}>
                  Keep current time
                </button>
              )}
              <button type="button" className="btn btn-primary btn-lg" disabled={!day || !time || saving} onClick={confirm}>
                {saving ? "Booking…" : "Confirm call"} <Icon name="arrow" />
              </button>
            </div>
          </div>
        </>
      ) : null}
    </AuthShell>
  );
}
