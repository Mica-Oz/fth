"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/app/ui/Icon";
import { useFth, type FilingType } from "@/app/lib/fth";
import AuthShell, { Assurances, StripLine } from "../_components/AuthShell";
import { loadDraft, saveDraft, SIGNUP_KEY, START_KEY, type SignupDraft } from "../_components/format";
import auth from "../_components/auth.module.css";
import { EMPTY_DETAILS, EMPTY_FINANCE, SAMPLE_DETAILS, SAMPLE_FINANCE, type Details, type Finance } from "./model";
import Preview8821 from "./Preview8821";
import { StepDetails, StepDone, StepFiling, StepFinance, StepReview } from "./steps";
import s from "./start.module.css";
import { track } from "@/app/lib/track";

const STEPS = ["Filing type", "Your details", "Financial snapshot", "Review & sign"];

interface Draft {
  step: number;
  filing: FilingType;
  details: Details;
  finance: Finance;
}

export default function StartFlow() {
  const proto = useFth();
  const [flowError, setFlowError] = useState("");
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [filing, setFiling] = useState<FilingType>("individual");
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const [finance, setFinance] = useState<Finance>(EMPTY_FINANCE);
  const [sig, setSig] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // hydrate: saved draft → signup prefill → proto filing type. ?step=N&filing=x&owed=range for demo/preview.
  useEffect(() => {
    if (!proto.ready || loaded) return;
    const d = loadDraft<Draft>(START_KEY);
    const su = loadDraft<SignupDraft>(SIGNUP_KEY);
    const q = new URLSearchParams(window.location.search);
    const qStep = Number(q.get("step"));
    const qFiling = q.get("filing") as FilingType | null;
    const f = qFiling && ["individual", "joint", "business"].includes(qFiling) ? qFiling : d.filing ?? proto.filingType;
    setFiling(f);
    if (qStep >= 2 && qStep <= 5) {
      setDetails(SAMPLE_DETAILS);
      setFinance({ ...SAMPLE_FINANCE, owed: q.get("owed") ?? SAMPLE_FINANCE.owed });
      setStep(qStep);
      setMaxStep(Math.min(qStep, 4));
    } else {
      // live mode: fall back to the signed-in account for people who didn't just sign up in this tab
      const acct = proto.mode === "live" ? proto.user : null;
      setDetails({
        ...EMPTY_DETAILS,
        firstName: su.firstName ?? acct?.firstName ?? "",
        lastName: su.lastName ?? acct?.lastName ?? "",
        phone: su.phone ?? acct?.phone ?? "",
        ...d.details,
      });
      setFinance({ ...EMPTY_FINANCE, ...d.finance });
      if (d.step && d.step < 5) {
        setStep(d.step);
        setMaxStep(d.step);
      }
    }
    setLoaded(true);
    if (!(qStep >= 2 && qStep <= 5)) track("start_opened", {}, { oncePerSession: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proto.ready, proto.filingType, loaded]);

  // autosave (prototype: session storage, never the signature)
  const persist = useCallback((patch: Partial<Draft>) => {
    const cur = loadDraft<Draft>(START_KEY);
    saveDraft<Partial<Draft>>(START_KEY, { ...cur, ...patch });
    setSavedAt("just now");
  }, []);

  const saveTimer = useRef<number | undefined>(undefined);
  const onDetailsDraft = useCallback(
    (d: Details) => {
      setDetails(d);
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => persist({ details: d }), 600);
    },
    [persist],
  );
  const onFinanceDraft = useCallback(
    (f: Finance) => {
      setFinance(f);
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => persist({ finance: f }), 600);
    },
    [persist],
  );

  const go = (n: number) => {
    if (n === 3 && step === 2) track("details_saved");
    if (n === 4) track("review_opened", {}, { oncePerSession: true });
    if (n === 5) track("form_signed");
    setStep(n);
    setMaxStep((m) => Math.max(m, Math.min(n, 4)));
    if (n < 5) persist({ step: n });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      top.current?.parentElement?.querySelector<HTMLElement>("[data-step-heading]")?.focus({ preventScroll: true });
    });
  };

  /** Signs and submits. Returns an error message to show on the review step, or null. */
  const submit = async (typedName: string) => {
    if (!sig) return "Draw your signature in the box above.";
    const r = await proto.submit8821({ filing, owedRange: finance.owed || null, signature: sig, typedName });
    if (!r.ok) return r.error;
    try {
      window.sessionStorage.removeItem(START_KEY);
    } catch {
      /* ignore */
    }
    go(5);
    return null;
  };

  const showGuard = proto.ready && !proto.signedIn && step < 5;
  const alreadyOnFile = proto.ready && proto.signedIn && proto.stage !== "authorize" && step < 5;

  const aside = (
    <>
      <div className={auth.asideLabel}>{step === 5 ? "Signed and submitted" : "Your form, filling in as you go"}</div>
      <Preview8821 filing={filing} d={details} sig={sig} status={step === 5 ? "signed" : step === 4 ? "ready" : "draft"} />
      <Assurances
        items={[
          { icon: "eye", text: "Read-only. We can see your transcripts — we can't file, pay or change anything." },
          { icon: "revoke", text: "Revoke it any time from your dashboard." },
          { icon: "lock", text: "SSNs and EINs are encrypted and shown only as the last 4 digits." },
        ]}
      />
    </>
  );

  return (
    <AuthShell
      wide
      aside={aside}
      strip={
        <StripLine
          step={step < 5 ? `Step ${step} of 4` : "Done"}
          title={step < 5 ? STEPS[step - 1] : "Form 8821 submitted"}
          note="Read-only IRS authorization · revoke any time"
        >
          <details className={s.stripPv}>
            <summary>
              Preview your Form 8821 <Icon name="chevronDown" size={14} />
            </summary>
            <Preview8821 filing={filing} d={details} sig={sig} status={step === 5 ? "signed" : step === 4 ? "ready" : "draft"} />
          </details>
        </StripLine>
      }
    >
      <div ref={top} />
      {showGuard && (
        <div className={`notice notice-blue ${s.guard}`}>
          <Icon name="user" />
          <div>
            <b style={{ fontWeight: 600 }}>You&apos;re not signed in.</b> Create a free account first so we can save your authorization and text
            you when your report is ready. You can still look through the form.
            <div className="btn-row">
              <Link href="/signup" className="btn btn-primary btn-sm">
                Create account
              </Link>
              <Link href="/login" className="btn btn-secondary btn-sm">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      )}
      {alreadyOnFile && (
        <div className={`notice ${proto.stage === "resign" ? "notice-amber" : "notice-mint"} ${s.guard}`}>
          <Icon name={proto.stage === "resign" ? "alert" : "check"} />
          <span>
            {proto.stage === "resign" ? (
              <>
                The IRS returned your last form. <Link href="/start/resign" style={{ fontWeight: 600, textDecoration: "underline" }}>Re-sign it here</Link> instead.
              </>
            ) : (
              <>
                Your Form 8821 is already on file. <Link href="/dashboard" style={{ fontWeight: 600, textDecoration: "underline" }}>Go to your dashboard</Link> to
                follow its progress.
              </>
            )}
          </span>
        </div>
      )}

      {step < 5 && (
        <ol className={s.stepper} aria-label="Progress">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const state = n < step ? s.done : n === step ? s.now : "";
            const reachable = n <= maxStep && n !== step;
            const inner = (
              <span className={s.stepLbl}>
                <span className={s.stepNum}>{n < step ? <Icon name="check" size={11} /> : n}</span>
                <span>{label}</span>
              </span>
            );
            return (
              <li key={label} className={state} aria-current={n === step ? "step" : undefined}>
                {reachable ? (
                  <button type="button" className={s.stepBtn} onClick={() => go(n)} aria-label={`Go to step ${n}: ${label}`}>
                    {inner}
                  </button>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ol>
      )}

      {flowError && step < 4 && (
        <div className={`notice notice-rose ${s.guard}`} role="alert">
          <Icon name="alert" />
          <span>{flowError}</span>
        </div>
      )}

      {!loaded ? null : step === 1 ? (
        <StepFiling
          value={filing}
          onChange={(f) => {
            setFiling(f);
            if (proto.signedIn || proto.mode === "prototype") void proto.saveSnapshot({ filingType: f });
            persist({ filing: f });
          }}
          onNext={() => go(2)}
        />
      ) : step === 2 ? (
        <StepDetails
          key={filing}
          filing={filing}
          defaults={details}
          onDraft={onDetailsDraft}
          onBack={() => go(1)}
          onNext={async (d) => {
            const next = { ...details, ...d };
            setDetails(next);
            persist({ details: next });
            setFlowError("");
            if (proto.signedIn) {
              const r = await proto.saveTaxpayer(filing, { ...next });
              if (!r.ok) return setFlowError(r.error);
            }
            go(3);
          }}
          savedAt={savedAt}
        />
      ) : step === 3 ? (
        <StepFinance
          filing={filing}
          defaults={finance}
          onDraft={onFinanceDraft}
          onBack={() => go(2)}
          onNext={async (f) => {
            setFinance(f);
            persist({ finance: f });
            setFlowError("");
            if (proto.signedIn) {
              const r = await proto.saveSnapshot({ filingType: filing, owedRange: f.owed || null });
              if (!r.ok) return setFlowError(r.error);
            }
            go(4);
          }}
          savedAt={savedAt}
        />
      ) : step === 4 ? (
        <StepReview filing={filing} details={details} finance={finance} goTo={go} onBack={() => go(3)} onSig={setSig} onSubmit={submit} />
      ) : (
        <StepDone filing={filing} details={details} owedRange={finance.owed || proto.owedRange} />
      )}
    </AuthShell>
  );
}
