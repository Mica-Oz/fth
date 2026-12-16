"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/app/ui/Icon";
import { taxpayer, specialist } from "@/app/lib/sample";
import { useFth } from "@/app/lib/fth";
import OtpInput from "./OtpInput";
import { loadDraft, maskPhone, SIGNUP_KEY, type SignupDraft } from "./format";
import s from "./auth.module.css";

const RESEND_SECONDS = 30;

/**
 * The 6-digit SMS step shared by sign-up and sign-in.
 * Prototype: any 6 digits pass, except 000000 which demos the error state.
 * Live: checked by Resolve Core through the BFF; the destination lives in an httpOnly cookie.
 */
export default function VerifyCode({
  onVerified,
  wrongNumber,
  submitLabel = "Verify and continue",
  masked,
}: {
  onVerified: (next: string) => void;
  wrongNumber: React.ReactNode;
  submitLabel?: string;
  /** Masked destination to show (e.g. from password sign-in). Defaults to the sign-up phone. */
  masked?: string;
}) {
  const fth = useFth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "ok">("idle");
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [resent, setResent] = useState(false);
  const [phone, setPhone] = useState<string>(taxpayer.phoneMasked);

  useEffect(() => {
    if (masked) return setPhone(masked);
    const d = loadDraft<SignupDraft>(SIGNUP_KEY);
    if (d.phone) setPhone(maskPhone(d.phone));
  }, [masked]);

  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);

  const verify = (c: string) => {
    if (c.length < 6) {
      setError("Enter all 6 digits of the code.");
      return;
    }
    setStatus("checking");
    setError("");
    void fth.verifyCode(c).then((r) => {
      if (!r.ok) {
        setStatus("idle");
        setError(r.error);
        return;
      }
      setStatus("ok");
      window.setTimeout(() => onVerified(r.next), 450);
    });
  };

  // auto-submit once the sixth digit lands
  const change = (v: string) => {
    setCode(v);
    if (error) setError("");
    if (v.length === 6 && status === "idle") verify(v);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        verify(code);
      }}
      noValidate
    >
      <div className={s.head}>
        <h1>{phone.includes("@") ? "Check your email" : "Check your phone"}</h1>
        <p>
          We {phone.includes("@") ? "emailed" : "texted"} a 6-digit code to <b className="mono">{phone}</b>. It expires in 10 minutes.
        </p>
      </div>

      <OtpInput
        value={code}
        onChange={change}
        state={error ? "error" : status === "ok" ? "ok" : undefined}
        disabled={status !== "idle"}
        describedBy={error ? "otp-err" : "otp-hint"}
      />
      {error ? (
        <p className="error" id="otp-err" role="alert" style={{ marginTop: 12, fontSize: 13, color: "var(--rose-ink)", fontWeight: 500 }}>
          {error}
        </p>
      ) : (
        <p id="otp-hint" className="fine" style={{ marginTop: 12 }}>
          {status === "ok" ? "Verified. One moment…" : "Tip: you can paste the whole code into the first box."}
        </p>
      )}

      <div className={s.otpMeta}>
        <span aria-live="polite">
          {left > 0 ? (
            <>
              {resent ? "New code sent. " : "Didn't get it? "}Resend in <span className="mono">0:{String(left).padStart(2, "0")}</span>
            </>
          ) : (
            <>
              Didn&apos;t get it?{" "}
              <button
                type="button"
                className={s.linkBtn}
                onClick={() => {
                  setLeft(RESEND_SECONDS);
                  setCode("");
                  setError("");
                  void fth.resendCode().then((r) => (r.ok ? setResent(true) : setError(r.error)));
                }}
              >
                Send a new code
              </button>
            </>
          )}
        </span>
        {wrongNumber}
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 28 }} disabled={status !== "idle"}>
        {status === "checking" ? "Checking…" : status === "ok" ? "Verified" : submitLabel}
        {status === "idle" && <Icon name="arrow" />}
        {status === "ok" && <Icon name="check" />}
      </button>

      <div className="notice notice-blue" style={{ marginTop: 24 }}>
        <Icon name="shieldCheck" />
        <span>
          We ask for a code each time you sign in so no one else can open your tax records — even with your password. Texts can take up to a
          minute to arrive.
        </span>
      </div>

      <p className="fine" style={{ marginTop: 20 }}>
        Still stuck? Call {specialist.phone}, Monday–Friday, 8am–8pm ET.{fth.mode === "prototype" && " Prototype: any 6 digits work; 000000 shows the error state."}
      </p>
    </form>
  );
}

export function WrongNumberLink({ href }: { href: string }) {
  return (
    <Link href={href} className={s.linkBtn}>
      Wrong number?
    </Link>
  );
}
