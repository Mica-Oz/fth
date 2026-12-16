"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/app/ui/Icon";
import s from "../contact.module.css";

type Mode = "message" | "consult";

const TOPICS = ["My report or request status", "Signing Form 8821", "Tax resolution", "The $89 report and strategy meeting", "My account or sign-in", "Something else"];

export default function ContactForm({ initialMode = "message" }: { initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  // ?type=consult opens the consultation form (read on the client so the page can be static)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("type") === "consult") setMode("consult");
  }, []);
  const [sent, setSent] = useState<null | { name: string; mode: Mode }>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    // Prototype: no real submission.
    setSent({ name: String(fd.get("name") || "").split(" ")[0], mode });
  }

  if (sent) {
    return (
      <div className={`tile ${s.formTile} ${s.done}`} role="status">
        <span className={s.doneIc}>
          <Icon name="check" size={22} />
        </span>
        <h2 className="h3">{sent.name ? `Thanks, ${sent.name}.` : "Thanks."} We have it.</h2>
        <p className="body">
          {sent.mode === "consult"
            ? "Someone from our team will call you in the window you picked. The call is free, and there's no obligation."
            : "A member of our support team will reply by email within one business day, usually sooner."}
        </p>
        <p className="small" style={{ marginTop: 4 }}>
          Need us sooner? Call <b className="mono">(888) 555-0142</b>, Mon–Fri, 8am–8pm ET.
        </p>
        <button type="button" className="btn btn-secondary" style={{ marginTop: 20 }} onClick={() => setSent(null)}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className={`tile ${s.formTile}`} onSubmit={onSubmit}>
      <div className={s.formHead}>
        <h2 className="h3">{mode === "consult" ? "Request a call back" : "Send us a message"}</h2>
        <div className="seg" role="group" aria-label="What would you like to do?">
          <button type="button" aria-pressed={mode === "message"} onClick={() => setMode("message")}>
            Message
          </button>
          <button type="button" aria-pressed={mode === "consult"} onClick={() => setMode("consult")}>
            Call back
          </button>
        </div>
      </div>
      <p className="small" style={{ marginBottom: 22 }}>
        {mode === "consult"
          ? "A short call to answer questions about your report or what to do next. Free, no obligation. Strategy meetings with a tax specialist are booked from your dashboard."
          : "We reply by email within one business day."}
      </p>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="c-name">Full name</label>
          <input id="c-name" name="name" className="input" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" className="input" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Mobile phone{mode === "message" && <span className={s.opt}> (optional)</span>}</label>
          <input id="c-phone" name="phone" type="tel" className="input" autoComplete="tel" placeholder="(555) 555-0123" required={mode === "consult"} />
        </div>
        {mode === "message" ? (
          <div className="field">
            <label htmlFor="c-topic">Topic</label>
            <select id="c-topic" name="topic" className="select" defaultValue={TOPICS[0]}>
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="field">
            <label htmlFor="c-owe">Roughly how much do you owe?</label>
            <select id="c-owe" name="owe" className="select" defaultValue="">
              <option value="" disabled>
                Choose a range
              </option>
              <option>Under $10,000</option>
              <option>$10,000–$25,000</option>
              <option>$25,000–$50,000</option>
              <option>Over $50,000</option>
              <option>I&apos;m not sure</option>
            </select>
          </div>
        )}

        {mode === "consult" && (
          <>
            <div className="field">
              <label htmlFor="c-day">Preferred day</label>
              <select id="c-day" name="day" className="select" defaultValue="Next business day">
                <option>Next business day</option>
                <option>Within 2–3 days</option>
                <option>Later this week</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="c-time">Preferred time (ET)</label>
              <select id="c-time" name="time" className="select" defaultValue="Morning, 8am–12pm">
                <option>Morning, 8am–12pm</option>
                <option>Afternoon, 12pm–4pm</option>
                <option>Evening, 4pm–8pm</option>
              </select>
            </div>
          </>
        )}

        <div className="field span-2">
          <label htmlFor="c-msg">{mode === "consult" ? "Anything we should know? (optional)" : "How can we help?"}</label>
          <textarea
            id="c-msg"
            name="message"
            className="textarea"
            required={mode === "message"}
            placeholder={mode === "consult" ? "For example: I got a CP504 notice last month." : "Please don't include your SSN or other tax ID numbers."}
          />
          {mode === "message" && <span className="hint">Please don&apos;t include your Social Security number. We&apos;ll never ask for it by email.</span>}
        </div>

        {mode === "consult" && (
          <label className="check span-2">
            <input type="checkbox" name="consent" required />
            <span>It&apos;s OK to call or text me at this number about my request. Message and data rates may apply.</span>
          </label>
        )}
      </div>

      <div className={s.formFoot}>
        <button type="submit" className="btn btn-primary btn-lg">
          {mode === "consult" ? "Request a call" : "Send message"} <Icon name="arrow" />
        </button>
        <span className="fine">
          <Icon name="lock" size={12} /> Sent securely. See our <Link href="/privacy">privacy policy</Link>.
        </span>
      </div>
    </form>
  );
}
