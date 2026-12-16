"use client";

import { useRef } from "react";
import s from "./auth.module.css";

/** Six single-digit boxes: auto-advance, backspace-to-previous, arrow keys, paste anywhere. */
export default function OtpInput({
  value,
  onChange,
  state,
  disabled,
  describedBy,
}: {
  value: string;
  onChange: (v: string) => void;
  state?: "error" | "ok";
  disabled?: boolean;
  describedBy?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length: 6 }, (_, i) => value[i] ?? "");
  const focus = (i: number) => refs.current[Math.max(0, Math.min(5, i))]?.focus();

  const write = (i: number, incoming: string) => {
    const d = incoming.replace(/\D/g, "");
    if (!d) return;
    const next = chars.slice();
    for (let k = 0; k < d.length && i + k < 6; k++) next[i + k] = d[k];
    onChange(next.join("").slice(0, 6));
    focus(i + d.length);
  };

  return (
    <div
      className={`${s.otp} ${state === "error" ? s.otpBad : state === "ok" ? s.otpOk : ""}`}
      role="group"
      aria-label="6-digit verification code"
      aria-describedby={describedBy}
    >
      {chars.map((c, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={c}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={state === "error" || undefined}
          maxLength={i === 0 ? 6 : 1}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const v = e.target.value;
            if (!v) {
              const next = chars.slice();
              next[i] = "";
              onChange(next.join(""));
              return;
            }
            // typed over an existing digit: keep only the newest char
            write(i, v.length > 1 && v.length < 6 ? v.slice(-1) : v);
          }}
          onPaste={(e) => {
            e.preventDefault();
            write(0, e.clipboardData.getData("text"));
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !chars[i] && i > 0) {
              e.preventDefault();
              const next = chars.slice();
              next[i - 1] = "";
              onChange(next.join(""));
              focus(i - 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              focus(i - 1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              focus(i + 1);
            }
          }}
        />
      ))}
    </div>
  );
}
