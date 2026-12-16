"use client";

import { useState } from "react";
import Icon from "@/app/ui/Icon";
import s from "../careers.module.css";

const AREAS = ["Enrolled agent or CPA", "Tax attorney", "Tax resolution specialist or mediator", "Client support", "Engineering or product", "Something else"];

export default function InterestForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className={`tile ${s.form} ${s.done}`} role="status">
        <span className={s.doneIc}>
          <Icon name="check" size={22} />
        </span>
        <h3 className="h3">You&apos;re on our list</h3>
        <p className="body">When a role opens that matches what you told us, we&apos;ll email you directly.</p>
        <button type="button" className="btn btn-secondary" onClick={() => setSent(false)}>
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form
      className={`tile ${s.form}`}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true); // Prototype: no real submission.
      }}
    >
      <h3 className="h3">Tell us about yourself</h3>
      <p className="small" style={{ margin: "6px 0 22px" }}>
        Two minutes. We&apos;ll only contact you about roles that fit.
      </p>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="k-name">Full name</label>
          <input id="k-name" name="name" className="input" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="k-email">Email</label>
          <input id="k-email" name="email" type="email" className="input" autoComplete="email" required />
        </div>
        <div className="field span-2">
          <label htmlFor="k-area">Area of interest</label>
          <select id="k-area" name="area" className="select" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <div className="field span-2">
          <label htmlFor="k-link">LinkedIn or résumé link</label>
          <input id="k-link" name="link" type="url" className="input" placeholder="https://" />
          <span className="hint">Or email your résumé to info@freetaxhistory.com.</span>
        </div>
        <div className="field span-2">
          <label htmlFor="k-note">
            Anything else? <span className={s.opt}>(optional)</span>
          </label>
          <textarea id="k-note" name="note" className="textarea" style={{ minHeight: 96 }} placeholder="Credentials, years of experience, where you're based." />
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 24 }}>
        Keep me in mind
      </button>
    </form>
  );
}
