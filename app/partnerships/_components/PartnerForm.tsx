"use client";

import { useState } from "react";
import Icon from "@/app/ui/Icon";
import s from "../partnerships.module.css";

const TYPES = ["CPA or tax preparer", "Financial advisor", "Attorney", "Other"];

export default function PartnerForm() {
  const [done, setDone] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Prototype: no real submission.
    setDone(String(new FormData(e.currentTarget).get("firm") || "your firm"));
  }

  if (done) {
    return (
      <div className={`tile ${s.form} ${s.done}`} role="status">
        <span className={s.doneIc}>
          <Icon name="check" size={22} />
        </span>
        <h3 className="h3">Thanks — we&apos;ll be in touch</h3>
        <p className="body">
          Someone from our partnerships team will email you within two business days to learn more about {done} and how you work with
          clients.
        </p>
        <button type="button" className="btn btn-secondary" onClick={() => setDone(null)}>
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form className={`tile ${s.form}`} onSubmit={onSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="p-name">Your name</label>
          <input id="p-name" name="name" className="input" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="p-firm">Firm or company</label>
          <input id="p-firm" name="firm" className="input" autoComplete="organization" required />
        </div>
        <div className="field">
          <label htmlFor="p-email">Work email</label>
          <input id="p-email" name="email" type="email" className="input" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="p-phone">
            Phone <span className={s.opt}>(optional)</span>
          </label>
          <input id="p-phone" name="phone" type="tel" className="input" autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor="p-type">You are a…</label>
          <select id="p-type" name="type" className="select" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-vol">Clients with IRS issues, per month</label>
          <select id="p-vol" name="volume" className="select" defaultValue="">
            <option value="" disabled>
              Rough estimate
            </option>
            <option>1–5</option>
            <option>6–20</option>
            <option>21–50</option>
            <option>More than 50</option>
            <option>Not sure yet</option>
          </select>
        </div>
        <div className="field span-2">
          <label htmlFor="p-msg">What did you have in mind?</label>
          <textarea id="p-msg" name="message" className="textarea" placeholder="Tell us about your practice and the clients you'd like to refer." />
        </div>
      </div>
      <div className={s.formFoot}>
        <button type="submit" className="btn btn-primary btn-lg">
          Start the conversation <Icon name="arrow" />
        </button>
        <span className="fine">
          Or email <a href="mailto:info@freetaxhistory.com">info@freetaxhistory.com</a>
        </span>
      </div>
    </form>
  );
}
