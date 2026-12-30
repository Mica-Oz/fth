"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import AuthShell, { Assurances, Field, StripLine, Timeline, aria } from "../_components/AuthShell";
import { digits, formatPhone, loadDraft, maskPhone, saveDraft, SIGNUP_KEY, type SignupDraft } from "../_components/format";
import s from "../_components/auth.module.css";
import { track } from "@/app/lib/track";

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(/^[A-Za-z][A-Za-z' -]*$/, `Use letters only, as it appears on your tax return`);

const schema = z.object({
  firstName: name("First name"),
  lastName: name("Last name"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email, like name@example.com"),
  phone: z
    .string()
    .refine((v) => digits(v).length === 10, "Enter a 10-digit US mobile number")
    .refine((v) => !/^[01]/.test(digits(v)), "US numbers can't start with 0 or 1"),
  password: z
    .string()
    .min(10, "Use at least 10 characters")
    .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Include at least one letter and one number"),
  smsConsent: z.literal(true, { errorMap: () => ({ message: "We need to text you a code each time you sign in" }) }),
  terms: z.literal(true, { errorMap: () => ({ message: "Please agree to the terms to continue" }) }),
});

type Inputs = z.input<typeof schema>;

function strength(pw: string) {
  if (!pw) return 0;
  let n = 0;
  if (pw.length >= 10) n++;
  if (pw.length >= 14) n++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) n++;
  return Math.max(1, Math.min(4, n));
}
const STRENGTH = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_HINT = [
  "At least 10 characters, with a letter and a number.",
  "Add more characters — longer is stronger.",
  "Mix in upper and lower case, or a symbol.",
  "Good. A few more characters makes it strong.",
  "Strong password.",
];

export default function SignupForm() {
  const router = useRouter();
  const fth = useFth();
  const [formError, setFormError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "" },
  });

  // restore a half-finished sign-up (never the password)
  useEffect(() => {
    const d = loadDraft<SignupDraft>(SIGNUP_KEY);
    if (d.email) reset({ firstName: d.firstName ?? "", lastName: d.lastName ?? "", email: d.email, phone: d.phone ?? "", password: "" });
  }, [reset]);

  const [first, last, email, phone, pw] = watch(["firstName", "lastName", "email", "phone", "password"]);
  const score = strength(pw ?? "");
  const fullName = `${first ?? ""} ${last ?? ""}`.trim();

  const submit = handleSubmit(async (data) => {
    setBusy(true);
    setFormError("");
    saveDraft<SignupDraft>(SIGNUP_KEY, {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phone: data.phone,
    });
    const r = await fth.signup({
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phone: data.phone,
      password: data.password,
    });
    if (!r.ok) {
      setBusy(false);
      setFormError(r.error);
      return;
    }
    track("signup_submitted");
    router.push("/signup/verify");
  });

  const phoneReg = register("phone");

  const aside = (
    <>
      <h2 className={s.asideTitle}>Your report starts with a secure account</h2>
      <p className={s.asideLede}>It takes about five minutes. We handle the IRS paperwork and the waiting.</p>

      <div className={`glass ${s.card} ${s.asideBlock}`} aria-live="polite">
        <div className={s.cardHead}>
          <span>Tax History Report</span>
          <span className="chip chip-sky-d">Free</span>
        </div>
        <div className={`${s.cardName} ${fullName ? "" : s.placeholder}`}>{fullName || "Your name"}</div>
        <div className={s.cardRows}>
          <div>
            <span>Years covered</span>
            <b>2015–2024</b>
          </div>
          <div>
            <span>Updates by text to</span>
            <b>{digits(phone ?? "").length >= 4 ? maskPhone(phone ?? "") : "—"}</b>
          </div>
          <div>
            <span>Sign-in email</span>
            <b>{email?.trim() || "—"}</b>
          </div>
        </div>
      </div>

      <div className={s.asideBlock}>
        <div className={s.asideLabel}>What happens next</div>
        <Timeline
          items={[
            { state: "now", title: "Create your account", meta: "1 min" },
            { state: "next", title: "Confirm your phone", detail: "A 6-digit code, every sign-in.", meta: "30 sec" },
            { state: "next", title: "E-sign IRS Form 8821", detail: "Read-only access to your transcripts.", meta: "3 min" },
            { state: "next", title: "Get your report", detail: "We text you when it's ready.", meta: "3–5 days" },
          ]}
        />
      </div>

      <Assurances
        items={[
          { icon: "card", text: "Free. No credit card, nothing to cancel." },
          { icon: "lock", text: "Encrypted in transit and at rest. We never sell your data." },
        ]}
      />
    </>
  );

  return (
    <AuthShell
      aside={aside}
      strip={<StripLine step="Step 1 of 3" title="Create your account" note="Free · no credit card · encrypted" />}
      topRight={
        <>
          <span className={s.helpText}>Have an account?</span>
          <Link href="/login">Sign in</Link>
        </>
      }
    >
      <div className={s.head}>
        <h1>Create your free account</h1>
        <p>Use your legal name as it appears on your tax return — the IRS matches on it.</p>
      </div>

      <form onSubmit={submit} noValidate className={s.stack}>
        <div className="form-grid">
          <Field id="firstName" label="First name" error={errors.firstName?.message}>
            <input className="input" autoComplete="given-name" {...aria("firstName", errors.firstName?.message)} {...register("firstName")} />
          </Field>
          <Field id="lastName" label="Last name" error={errors.lastName?.message}>
            <input className="input" autoComplete="family-name" {...aria("lastName", errors.lastName?.message)} {...register("lastName")} />
          </Field>
        </div>

        <Field id="email" label="Email" error={errors.email?.message}>
          <input
            className="input"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...aria("email", errors.email?.message)}
            {...register("email")}
          />
        </Field>

        <Field id="phone" label="Mobile phone" error={errors.phone?.message} hint="We text a sign-in code here, plus a note when your report is ready.">
          <input
            className="input mono"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(555) 555-5555"
            {...aria("phone", errors.phone?.message, true)}
            {...phoneReg}
            onChange={(e) => {
              setValue("phone", formatPhone(e.target.value), { shouldValidate: !!errors.phone });
            }}
          />
        </Field>

        <Field id="password" label="Password" error={errors.password?.message}>
          <div className={s.withBtn}>
            <input
              className="input"
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              {...aria("password", errors.password?.message, true)}
              {...register("password")}
            />
            <button type="button" className={s.reveal} onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"}>
              <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
            </button>
          </div>
          <div className={`${s.meter} ${score ? s[`s${score}`] : ""}`} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className={`${s.meterRow} ${score ? s[`s${score}`] : ""}`} id="password-hint" aria-live="polite">
            <span>{STRENGTH_HINT[score]}</span>
            {score ? <b>{STRENGTH[score]}</b> : null}
          </div>
        </Field>

        <div className="divider" style={{ margin: "6px 0 2px" }} />

        <div className={s.checkField}>
          <label className="check">
            <input type="checkbox" {...register("smsConsent")} aria-invalid={errors.smsConsent ? true : undefined} />
            <span>
              Text me sign-in codes and updates about my report. Message and data rates may apply. Reply STOP to opt out of updates.
            </span>
          </label>
          {errors.smsConsent && (
            <p className="error" role="alert">
              {errors.smsConsent.message}
            </p>
          )}
        </div>
        <div className={s.checkField}>
          <label className="check">
            <input type="checkbox" {...register("terms")} aria-invalid={errors.terms ? true : undefined} />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="accent">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="accent">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && (
            <p className="error" role="alert">
              {errors.terms.message}
            </p>
          )}
        </div>

        {formError && (
          <div className="notice notice-rose" role="alert">
            <Icon name="alert" />
            <span>
              {formError}
              {/already/.test(formError) && (
                <>
                  {" "}
                  <Link href="/login" style={{ fontWeight: 600, textDecoration: "underline" }}>
                    Sign in
                  </Link>
                </>
              )}
            </span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 6 }} disabled={busy}>
          {busy ? "Creating your account…" : "Create account"} {!busy && <Icon name="arrow" />}
        </button>
        <p className="fine" style={{ textAlign: "center" }}>
          Next, we&apos;ll text you a code to confirm your phone.
        </p>
      </form>

      <p className={s.alt}>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
