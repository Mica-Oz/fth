"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Icon from "@/app/ui/Icon";
import { stages, type Stage } from "@/app/lib/sample";
import { useFth } from "@/app/lib/fth";
import { LOGIN_KEY, saveDraft, type LoginDraft } from "../_components/format";
import AuthShell, { Assurances, Field, StripLine, Timeline, aria } from "../_components/AuthShell";
import s from "../_components/auth.module.css";

const email = z.string().trim().min(1, "Email is required").email("Enter a valid email, like name@example.com");
const loginSchema = z.object({ email, password: z.string().min(1, "Password is required") });
const resetSchema = z.object({ email });
const codeSchema = z.object({
  destination: z
    .string()
    .trim()
    .min(1, "Enter your email or mobile number")
    .refine((v) => /^\S+@\S+\.\S+$/.test(v) || v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length === 10, "Enter a valid email, or a 10-digit US mobile number"),
});

type LoginInputs = z.infer<typeof loginSchema>;
type ResetInputs = z.infer<typeof resetSchema>;
type CodeInputs = z.infer<typeof codeSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "code" | "forgot" | "sent">("login");
  const [formError, setFormError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const login = useForm<LoginInputs>({ resolver: zodResolver(loginSchema), mode: "onTouched", defaultValues: { email: "", password: "" } });
  const forgot = useForm<ResetInputs>({ resolver: zodResolver(resetSchema), mode: "onTouched", defaultValues: { email: "" } });
  const codeForm = useForm<CodeInputs>({ resolver: zodResolver(codeSchema), mode: "onTouched", defaultValues: { destination: "" } });
  const ce = codeForm.formState.errors;
  const le = login.formState.errors;
  const fe = forgot.formState.errors;

  const fth = useFth();

  const onLogin = login.handleSubmit(async (d) => {
    setBusy(true);
    setFormError("");
    const r = await fth.passwordSignin(d.email.trim(), d.password);
    if (!r.ok) {
      setBusy(false);
      setFormError(r.error);
      return;
    }
    if (r.next !== "code") return router.push(r.next);
    saveDraft<LoginDraft>(LOGIN_KEY, { masked: r.masked ?? "" });
    router.push("/login/verify");
  });

  /** Passwordless: a one-time code to the phone (or email) on the account. */
  const onCode = codeForm.handleSubmit(async (d) => {
    setBusy(true);
    setFormError("");
    const r = await fth.requestCode(d.destination.trim());
    if (!r.ok) {
      setBusy(false);
      setFormError(r.error);
      return;
    }
    saveDraft<LoginDraft>(LOGIN_KEY, { masked: r.masked });
    router.push("/login/verify");
  });

  const demo = (stage: Stage) => {
    fth.demo?.set({ signedIn: true, phoneVerified: true, stage });
    router.push(stage === "authorize" ? "/start" : "/dashboard");
  };

  const errorNote = formError ? (
    <div className="notice notice-rose" role="alert">
      <Icon name="alert" />
      <span>{formError}</span>
    </div>
  ) : null;

  const onForgot = forgot.handleSubmit((d) => {
    setBusy(true);
    window.setTimeout(() => {
      setSentTo(d.email.trim());
      setBusy(false);
      setMode("sent");
    }, 500);
  });

  const aside = (
    <>
      <h2 className={s.asideTitle}>Welcome back</h2>
      <p className={s.asideLede}>Your dashboard shows where your IRS request stands, your report when it&apos;s ready, and who to call.</p>
      <div className={`glass ${s.card} ${s.asideBlock}`}>
        <div className={s.cardHead} style={{ marginBottom: 16 }}>
          <span>Request status, as you&apos;ll see it</span>
          <span className="chip chip-sky-d">Example</span>
        </div>
        <Timeline
          items={stages.map((st, i) => ({
            state: i < 2 ? ("done" as const) : i === 2 ? ("now" as const) : ("next" as const),
            title: st.title,
            meta: st.date,
          }))}
        />
      </div>
      <Assurances
        items={[
          { icon: "shieldCheck", text: "Two-step sign-in: your password, then a code on your phone." },
          { icon: "lock", text: "Encrypted in transit and at rest." },
        ]}
      />
    </>
  );

  return (
    <AuthShell
      aside={aside}
      strip={<StripLine title={mode === "login" || mode === "code" ? "Sign in" : "Reset your password"} note="Two-step sign-in · encrypted" />}
      topRight={
        <>
          <span className={s.helpText}>New here?</span>
          <Link href="/signup">Create an account</Link>
        </>
      }
    >
      {mode === "login" && (
        <>
          <div className={s.head}>
            <h1>Sign in</h1>
            <p>Use the email and password you signed up with. We&apos;ll text a code to confirm it&apos;s you.</p>
          </div>
          <form onSubmit={onLogin} noValidate className={s.stack}>
            <Field id="email" label="Email" error={le.email?.message}>
              <input className="input" type="email" autoComplete="email" {...aria("email", le.email?.message)} {...login.register("email")} />
            </Field>
            <Field
              id="password"
              label="Password"
              error={le.password?.message}
              aside={
                <button
                  type="button"
                  className={s.linkBtn}
                  onClick={() => {
                    forgot.setValue("email", login.getValues("email"));
                    setMode("forgot");
                  }}
                >
                  Forgot password?
                </button>
              }
            >
              <div className={s.withBtn}>
                <input
                  className="input"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  {...aria("password", le.password?.message)}
                  {...login.register("password")}
                />
                <button type="button" className={s.reveal} onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"}>
                  <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
                </button>
              </div>
            </Field>
            {errorNote}
            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 8 }} disabled={busy}>
              {busy ? "Checking…" : "Continue"} {!busy && <Icon name="arrow" />}
            </button>
            <button
              type="button"
              className={s.linkBtn}
              style={{ alignSelf: "center" }}
              onClick={() => {
                setFormError("");
                codeForm.setValue("destination", login.getValues("email"));
                setMode("code");
              }}
            >
              Sign in with a one-time code instead
            </button>
          </form>
          <p className={s.alt}>
            New to FreeTaxHistory? <Link href="/signup">Create a free account</Link>
          </p>
          {/* Prototype only */}
          {fth.demo && (
          <div className="notice notice-blue" style={{ marginTop: 28, flexDirection: "column", gap: 12 }}>
            <div>
              <b>Prototype demo account</b>
              <div style={{ marginTop: 2 }}>Skip sign-in and open the dashboard as Dana Whitfield.</div>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => demo("ready")}>
                Report ready
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => demo("sent")}>
                Waiting on IRS
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => demo("authorize")}>
                New account
              </button>
            </div>
          </div>
          )}
        </>
      )}

      {mode === "code" && (
        <>
          <div className={s.head}>
            <h1>Sign in with a code</h1>
            <p>Enter the email or mobile number on your account. We&apos;ll send a 6-digit code — no password needed.</p>
          </div>
          <form onSubmit={onCode} noValidate className={s.stack}>
            <Field id="destination" label="Email or mobile phone" error={ce.destination?.message}>
              <input
                className="input"
                autoComplete="username"
                autoFocus
                {...aria("destination", ce.destination?.message)}
                {...codeForm.register("destination")}
              />
            </Field>
            {errorNote}
            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 8 }} disabled={busy}>
              {busy ? "Sending…" : "Send me a code"} {!busy && <Icon name="arrow" />}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg btn-block"
              onClick={() => {
                setFormError("");
                setMode("login");
              }}
            >
              <Icon name="arrowLeft" /> Use my password
            </button>
          </form>
        </>
      )}

      {mode === "forgot" && (
        <>
          <div className={s.head}>
            <h1>Reset your password</h1>
            <p>Enter the email on your account and we&apos;ll send you a link to choose a new password.</p>
          </div>
          <form onSubmit={onForgot} noValidate className={s.stack}>
            <Field id="resetEmail" label="Email" error={fe.email?.message}>
              <input className="input" type="email" autoComplete="email" autoFocus {...aria("resetEmail", fe.email?.message)} {...forgot.register("email")} />
            </Field>
            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 8 }} disabled={busy}>
              {busy ? "Sending…" : "Send reset link"}
            </button>
            <button type="button" className="btn btn-secondary btn-lg btn-block" onClick={() => setMode("login")}>
              <Icon name="arrowLeft" /> Back to sign in
            </button>
          </form>
        </>
      )}

      {mode === "sent" && (
        <div role="status">
          <div className={s.head}>
            <span className="chip chip-mint" style={{ marginBottom: 18 }}>
              <Icon name="check" /> Link sent
            </span>
            <h1>Check your email</h1>
            <p>
              If there&apos;s an account for <b>{sentTo}</b>, a reset link is on its way. It works once and expires in 60 minutes.
            </p>
          </div>
          <div className="notice notice-blue">
            <Icon name="info" />
            <span>Nothing after a few minutes? Check your spam folder, or make sure this is the email you signed up with.</span>
          </div>
          <div className={s.stack} style={{ marginTop: 28 }}>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => setMode("login")}>
              Back to sign in
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg btn-block"
              onClick={() => {
                setMode("forgot");
              }}
            >
              Use a different email
            </button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
