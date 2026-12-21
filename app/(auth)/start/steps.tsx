"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm, type Resolver, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Icon from "@/app/ui/Icon";
import type { FilingType } from "@/app/lib/proto";
import { OFFER, owesTenKOrMore } from "@/app/lib/sample";
import { Field, aria } from "../_components/AuthShell";
import AddressInput from "../_components/AddressInput";
import SignaturePad, { type Signature } from "../_components/SignaturePad";
import { formatDOB, formatEIN, formatPhone, formatSSN, ssnLast4, US_STATES } from "../_components/format";
import auth from "../_components/auth.module.css";
import f from "../_components/funnel.module.css";
import {
  detailsSchema,
  ENTITY,
  FILING,
  financeSchema,
  OPTS,
  optLabel,
  SAMPLE_DETAILS,
  SAMPLE_FINANCE,
  signerName,
  taxMatters,
  type Details,
  type Finance,
} from "./model";
import s from "./start.module.css";

/* ====================================================================== */
/* shared bits                                                            */
/* ====================================================================== */

export function NavRow({
  onBack,
  next = "Continue",
  savedAt,
  busy,
  disabled,
}: {
  onBack?: () => void;
  next?: React.ReactNode;
  savedAt?: string | null;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className={s.nav}>
      <span className={s.saved} aria-live="polite">
        {savedAt ? (
          <>
            <Icon name="check" /> Progress saved {savedAt}
          </>
        ) : (
          <span className={s.savedQuiet}>
            <Icon name="lock" /> Encrypted · saved as you go
          </span>
        )}
      </span>
      <div className="btn-row">
        {onBack && (
          <button type="button" className="btn btn-secondary btn-lg" onClick={onBack}>
            <Icon name="arrowLeft" /> Back
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={busy || disabled}>
          {next}
        </button>
      </div>
    </div>
  );
}

function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className={s.head}>
      <h1 tabIndex={-1} data-step-heading>
        {title}
      </h1>
      {children ? <p>{children}</p> : null}
    </div>
  );
}

function QuickFill({ onFill }: { onFill: () => void }) {
  return (
    <p className={`fine ${s.quick}`}>
      Prototype:{" "}
      <button type="button" className={auth.linkBtn} style={{ fontSize: 12 }} onClick={onFill}>
        fill with sample details
      </button>
    </p>
  );
}

/** Text input that reformats as you type (phone, SSN, DOB, EIN). */
function Masked({
  reg,
  fmt,
  set,
  ...rest
}: {
  reg: UseFormRegisterReturn;
  fmt: (v: string) => string;
  set: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  return (
    <input
      {...rest}
      {...reg}
      onChange={(e) => {
        set(fmt(e.target.value));
      }}
    />
  );
}

function SsnInput({ id, reg, set, error }: { id: string; reg: UseFormRegisterReturn; set: (v: string) => void; error?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className={auth.withBtn}>
      <Masked
        className="input mono"
        type={show ? "text" : "password"}
        inputMode="numeric"
        autoComplete="off"
        placeholder="•••-••-••••"
        reg={reg}
        fmt={formatSSN}
        set={set}
        {...aria(id, error, true)}
      />
      <button type="button" className={auth.reveal} onClick={() => setShow((v) => !v)} aria-label={show ? "Hide number" : "Show number"} aria-pressed={show}>
        <Icon name={show ? "eyeOff" : "eye"} size={18} />
      </button>
    </div>
  );
}

/* ====================================================================== */
/* 1 · filing type                                                        */
/* ====================================================================== */

export function StepFiling({ value, onChange, onNext }: { value: FilingType; onChange: (f: FilingType) => void; onNext: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
    >
      <Head title="Whose tax records should we request?">
        This decides which version of Form 8821 you sign. You can add another person or a business later.
      </Head>
      <fieldset className={s.group}>
        <legend className="sr-only">Filing type</legend>
        <div className={s.opts} role="radiogroup">
          {FILING.map((f) => {
            const on = value === f.id;
            return (
              <label key={f.id} className={`${s.opt} ${on ? s.optOn : ""}`}>
                <input type="radio" name="filing" value={f.id} checked={on} onChange={() => onChange(f.id)} />
                <span className={s.optIc}>
                  <Icon name={f.icon} size={20} />
                </span>
                <span>
                  <b>{f.title}</b>
                  <p>{f.text}</p>
                </span>
                <span className={s.radio} aria-hidden="true">
                  {on && <Icon name="check" size={12} />}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <NavRow />
    </form>
  );
}

/* ====================================================================== */
/* 2 · taxpayer details                                                   */
/* ====================================================================== */

export function StepDetails({
  filing,
  defaults,
  onDraft,
  onBack,
  onNext,
  savedAt,
}: {
  filing: FilingType;
  defaults: Details;
  onDraft: (d: Details) => void;
  onBack: () => void;
  onNext: (d: Details) => void;
  savedAt: string | null;
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, submitCount },
  } = useForm<Details>({
    resolver: zodResolver(detailsSchema(filing) as unknown as z.ZodType<Details>) as unknown as Resolver<Details>,
    mode: "onTouched",
    defaultValues: defaults,
  });

  useEffect(() => {
    const sub = watch((v) => onDraft(v as Details));
    return () => sub.unsubscribe();
  }, [watch, onDraft]);

  const setter = (k: keyof Details) => (v: string) => setValue(k, v, { shouldValidate: submitCount > 0 || !!errors[k], shouldDirty: true });
  const e = (k: keyof Details) => errors[k]?.message;
  const biz = filing === "business";
  const joint = filing === "joint";

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate>
      <Head
        title={biz ? "About the business" : joint ? "About you and your spouse" : "About you"}
      >
        {biz
          ? "Enter the business exactly as the IRS knows it — the name and EIN on your last return."
          : "Enter everything exactly as it appears on your most recent tax return. The IRS rejects forms that don't match its records."}
      </Head>
      <QuickFill onFill={() => reset(SAMPLE_DETAILS)} />

      {biz && (
        <fieldset className={s.group}>
          <legend className={s.legend}>Business</legend>
          <div className="form-grid">
            <Field id="businessName" label="Legal business name" error={e("businessName")} className="span-2">
              <input className="input" autoComplete="organization" {...aria("businessName", e("businessName"))} {...register("businessName")} />
            </Field>
            <Field id="ein" label="Employer ID number (EIN)" error={e("ein")} hint="9 digits, on your IRS letter CP 575.">
              <Masked className="input mono" inputMode="numeric" placeholder="12-3456789" reg={register("ein")} fmt={formatEIN} set={setter("ein")} {...aria("ein", e("ein"), true)} />
            </Field>
            <Field id="entityType" label="Business type" error={e("entityType")}>
              <select className="select" {...aria("entityType", e("entityType"))} {...register("entityType")}>
                <option value="">Choose one</option>
                {ENTITY.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>
      )}

      <fieldset className={s.group}>
        <legend className={s.legend}>{biz ? "You, signing for the business" : "You"}</legend>
        <div className="form-grid">
          <Field id="firstName" label="Legal first name" error={e("firstName")}>
            <input className="input" autoComplete="given-name" {...aria("firstName", e("firstName"))} {...register("firstName")} />
          </Field>
          <Field id="lastName" label="Legal last name" error={e("lastName")}>
            <input className="input" autoComplete="family-name" {...aria("lastName", e("lastName"))} {...register("lastName")} />
          </Field>
          {biz ? (
            <Field id="title" label="Your title" error={e("title")} hint="Owner, partner, president, managing member…">
              <input className="input" autoComplete="organization-title" {...aria("title", e("title"), true)} {...register("title")} />
            </Field>
          ) : (
            <>
              <Field id="ssn" label="Social Security number" error={e("ssn")} hint="Encrypted, then masked. Only the last 4 are ever shown.">
                <SsnInput id="ssn" reg={register("ssn")} set={setter("ssn")} error={e("ssn")} />
              </Field>
              <Field id="dob" label="Date of birth" error={e("dob")}>
                <Masked className="input mono" inputMode="numeric" autoComplete="bday" placeholder="MM/DD/YYYY" reg={register("dob")} fmt={formatDOB} set={setter("dob")} {...aria("dob", e("dob"))} />
              </Field>
            </>
          )}
          <Field id="phone" label="Phone" error={e("phone")}>
            <Masked className="input mono" type="tel" autoComplete="tel-national" placeholder="(555) 555-5555" reg={register("phone")} fmt={formatPhone} set={setter("phone")} {...aria("phone", e("phone"))} />
          </Field>
        </div>
      </fieldset>

      <fieldset className={s.group}>
        <legend className={s.legend}>
          {biz ? "Business address" : "Home address"}
          <small>As on your last return</small>
        </legend>
        <div className="form-grid">
          <Field id="street" label="Street address" error={e("street")} className="span-2">
            <AddressInput
              className="input"
              autoComplete="address-line1"
              {...aria("street", e("street"))}
              reg={register("street")}
              onPick={(a) => {
                const opts = { shouldValidate: true, shouldDirty: true };
                setValue("street", a.street, opts);
                if (a.city) setValue("city", a.city, opts);
                if (US_STATES.includes(a.state)) setValue("state", a.state, opts);
                if (a.zip) setValue("zip", a.zip, opts);
                document.getElementById("apt")?.focus();
              }}
            />
          </Field>
          <Field id="apt" label={<>Apt, suite <span style={{ fontWeight: 400, color: "var(--ink-3)" }}>(optional)</span></>}>
            <input className="input" autoComplete="address-line2" id="apt" {...register("apt")} />
          </Field>
          <Field id="city" label="City" error={e("city")}>
            <input className="input" autoComplete="address-level2" {...aria("city", e("city"))} {...register("city")} />
          </Field>
          <Field id="state" label="State" error={e("state")}>
            <select className="select" autoComplete="address-level1" {...aria("state", e("state"))} {...register("state")}>
              <option value="">Choose</option>
              {US_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </Field>
          <Field id="zip" label="ZIP code" error={e("zip")}>
            <input className="input mono" inputMode="numeric" autoComplete="postal-code" maxLength={10} {...aria("zip", e("zip"))} {...register("zip")} />
          </Field>
        </div>
      </fieldset>

      {joint && (
        <fieldset className={s.group}>
          <legend className={s.legend}>Your spouse</legend>
          <p className={s.legendNote}>
            The IRS needs each spouse to authorize separately. After you sign, we&apos;ll email your spouse a secure link to review and sign their
            own Form 8821 — it takes them about two minutes. Your report covers both of you once they do.
          </p>
          <div className="form-grid">
            <Field id="spouseFirst" label="Spouse's legal first name" error={e("spouseFirst")}>
              <input className="input" {...aria("spouseFirst", e("spouseFirst"))} {...register("spouseFirst")} />
            </Field>
            <Field id="spouseLast" label="Spouse's legal last name" error={e("spouseLast")}>
              <input className="input" {...aria("spouseLast", e("spouseLast"))} {...register("spouseLast")} />
            </Field>
            <Field id="spouseSsn" label="Spouse's SSN" error={e("spouseSsn")} hint="Encrypted, then masked.">
              <SsnInput id="spouseSsn" reg={register("spouseSsn")} set={setter("spouseSsn")} error={e("spouseSsn")} />
            </Field>
            <Field id="spouseEmail" label="Spouse's email" error={e("spouseEmail")} hint="We send the signing link here.">
              <input className="input" type="email" {...aria("spouseEmail", e("spouseEmail"), true)} {...register("spouseEmail")} />
            </Field>
          </div>
        </fieldset>
      )}

      <div className="notice notice-mint" style={{ marginTop: 28 }}>
        <Icon name="lock" />
        <span>
          {biz ? "Your EIN is" : "Your SSN is"} encrypted the moment you type it and only ever used to request your IRS records. We never sell or
          share it.
        </span>
      </div>

      <NavRow onBack={onBack} savedAt={savedAt} />
    </form>
  );
}

/* ====================================================================== */
/* 3 · financial snapshot                                                 */
/* ====================================================================== */

function Pills({ name, label, hint, reg, error }: { name: keyof Finance; label: string; hint?: string; reg: UseFormRegisterReturn; error?: string }) {
  return (
    <fieldset className={s.q} aria-describedby={error ? `${name}-err` : undefined}>
      <legend className={s.qLabel}>
        {label}
        {hint ? <span className={s.qHint}>{hint}</span> : null}
      </legend>
      <div className={`${s.pills} ${error ? s.pillsBad : ""}`}>
        {OPTS[name].map(([v, l]) => (
          <label key={v} className={s.pill}>
            <input type="radio" value={v} {...reg} />
            <span>{l}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p className="error" id={`${name}-err`} role="alert" style={{ fontSize: 12.5, color: "var(--rose-ink)", fontWeight: 500 }}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function StepFinance({
  filing,
  defaults,
  onDraft,
  onBack,
  onNext,
  savedAt,
}: {
  filing: FilingType;
  defaults: Finance;
  onDraft: (f: Finance) => void;
  onBack: () => void;
  onNext: (f: Finance) => void;
  savedAt: string | null;
}) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<Finance>({ resolver: zodResolver(financeSchema), mode: "onChange", defaultValues: defaults });

  useEffect(() => {
    const sub = watch((v) => onDraft(v as Finance));
    return () => sub.unsubscribe();
  }, [watch, onDraft]);

  const e = (k: keyof Finance) => errors[k]?.message;
  const p = (k: keyof Finance, label: string, hint?: string) => <Pills name={k} label={label} hint={hint} reg={register(k)} error={e(k)} />;

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate>
      <Head title="A quick financial snapshot">
        Ranges are fine — nothing here is sent to the IRS. It helps us check which relief options could fit once your transcripts arrive, so your
        report can be specific.
      </Head>
      <QuickFill onFill={() => reset(SAMPLE_FINANCE)} />

      <fieldset className={s.group}>
        <legend className={s.legend}>What you owe</legend>
        <div className={s.qGrid}>
          {p("owed", "Roughly how much do you think you owe the IRS?", filing === "business" ? "Personal and business" : undefined)}
          {p("unfiled", "How many years haven't you filed?")}
        </div>
      </fieldset>

      <fieldset className={s.group}>
        <legend className={s.legend}>
          Income and household
          <small>After taxes, per month</small>
        </legend>
        {p("employment", "Work")}
        <div style={{ marginTop: 22 }}>{p("income", "Monthly household income")}</div>
        <div style={{ marginTop: 22 }}>{p("household", "People in your household", "Including you")}</div>
      </fieldset>

      <fieldset className={s.group}>
        <legend className={s.legend}>What you own</legend>
        <div className={s.qGrid}>
          {p("home", "Your home")}
          {p("vehicles", "Vehicles")}
          {p("bank", "Total in bank accounts")}
          {p("retirement", "Retirement accounts (401k, IRA)")}
        </div>
      </fieldset>

      <div className="notice notice-blue" style={{ marginTop: 28 }}>
        <Icon name="info" />
        <span>
          Why we ask: the IRS weighs income, household size and assets when deciding on payment plans, settlements and hardship status. Knowing them
          now means your report can say which options are realistic — not just list them.
        </span>
      </div>

      <NavRow onBack={onBack} savedAt={savedAt} />
    </form>
  );
}

/* ====================================================================== */
/* 4 · review & sign                                                      */
/* ====================================================================== */

export function StepReview({
  filing,
  details,
  finance,
  goTo,
  onBack,
  onSig,
  onSubmit,
}: {
  filing: FilingType;
  details: Details;
  finance: Finance;
  goTo: (step: number) => void;
  onBack: () => void;
  onSig: (dataUrl: string | null) => void;
  /** Resolves to an error message, or null when submitted. */
  onSubmit: (typedName: string) => Promise<string | null>;
}) {
  const expected = signerName(details);
  const biz = filing === "business";
  const joint = filing === "joint";
  const [sig, setSig] = useState<Signature>(null);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const schema = z.object({
    typed: z
      .string()
      .trim()
      .min(1, "Type your full name")
      .refine((v) => v.replace(/\s+/g, " ").toLowerCase() === expected.toLowerCase(), `Type your name exactly as entered: ${expected}`),
    consent: z.literal(true, { errorMap: () => ({ message: "Please confirm to sign" }) }),
  });
  type Inputs = z.input<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors, submitCount },
  } = useForm<Inputs>({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: { typed: "" } });

  const sigError = !sig
    ? submitCount > 0
      ? "Draw your signature in the box above."
      : undefined
    : sig.width < 90 || sig.points < 24
      ? "That looks like initials or a mark. The IRS rejects those — please sign your full name."
      : undefined;

  const submit = handleSubmit(async (v) => {
    if (sigError || !sig) return;
    setBusy(true);
    setSubmitError("");
    const err = await onSubmit(v.typed.trim());
    if (err) {
      setBusy(false);
      setSubmitError(err);
    }
  });

  const who = biz ? details.businessName : expected;
  const rows: { k: string; v: React.ReactNode; sub?: React.ReactNode; step: number }[] = [
    { k: "Filing for", v: FILING.find((f) => f.id === filing)?.title, step: 1 },
    ...(biz
      ? [
          { k: "Business", v: details.businessName, sub: `EIN ••-•••${details.ein.replace(/\D/g, "").slice(5)} · ${ENTITY.find((x) => x.id === details.entityType)?.label ?? ""}`, step: 2 },
          { k: "Signing", v: `${expected}, ${details.title}`, sub: details.phone, step: 2 },
        ]
      : [{ k: "Taxpayer", v: expected, sub: <span className="mono">SSN {ssnLast4(details.ssn)} · Born {details.dob}</span>, step: 2 }]),
    {
      k: "Address",
      v: [details.street, details.apt].filter(Boolean).join(", "),
      sub: `${details.city}, ${details.state} ${details.zip}`,
      step: 2,
    },
    ...(joint
      ? [{ k: "Spouse", v: signerName({ firstName: details.spouseFirst, lastName: details.spouseLast }), sub: `Signing link goes to ${details.spouseEmail}`, step: 2 }]
      : []),
    {
      k: "Snapshot",
      v: `${finance.owed === "unsure" ? "Not sure what's owed" : `Owes ${optLabel("owed", finance.owed).replace(/^Under|^More/, (m) => m.toLowerCase())}`} · ${
        finance.unfiled === "unsure" ? "unfiled years not sure" : finance.unfiled === "0" ? "no unfiled years" : `${finance.unfiled} unfiled year${finance.unfiled === "1" ? "" : "s"}`
      }`,
      sub: `${optLabel("income", finance.income)}/mo · household of ${finance.household}`,
      step: 3,
    },
  ];

  return (
    <form onSubmit={submit} noValidate>
      <Head title="Review and sign">
        Check your details, read what you&apos;re authorizing, then sign. This is the only form we need from {biz ? "the business" : "you"}.
      </Head>

      <dl className={s.sum}>
        {rows.map((r) => (
          <div className={s.sumRow} key={r.k}>
            <dt>{r.k}</dt>
            <dd>
              {r.v}
              {r.sub ? <small>{r.sub}</small> : null}
            </dd>
            <button type="button" className={s.edit} onClick={() => goTo(r.step)} aria-label={`Edit ${r.k.toLowerCase()}`}>
              Edit
            </button>
          </div>
        ))}
      </dl>

      <fieldset className={s.group} style={{ marginTop: 32 }}>
        <legend className={s.legend}>What Form 8821 lets us do</legend>
        <p className={s.legendNote}>
          Form 8821 is the IRS&apos;s Tax Information Authorization. In plain English, here&apos;s exactly what signing it means for {who || "you"}.
        </p>
        <div className={s.auth}>
          <div className={`${s.authCol} ${s.yes}`}>
            <h3>
              <Icon name="check" /> It allows us to
            </h3>
            <ul>
              <li><Icon name="check" size={14} />Receive and read your IRS transcripts</li>
              <li><Icon name="check" size={14} />For income tax, Form {taxMatters(filing, details)[0].form}</li>
              <li><Icon name="check" size={14} />For tax years 2015 through 2024</li>
              <li><Icon name="check" size={14} />Ask the IRS questions about those records</li>
            </ul>
          </div>
          <div className={`${s.authCol} ${s.no}`}>
            <h3>
              <Icon name="close" /> It doesn&apos;t let us
            </h3>
            <ul>
              <li><Icon name="close" size={14} />File, amend or sign returns for you</li>
              <li><Icon name="close" size={14} />Make or receive payments, or touch refunds</li>
              <li><Icon name="close" size={14} />Represent you or negotiate with the IRS</li>
              <li><Icon name="close" size={14} />Change anything on your IRS account</li>
            </ul>
          </div>
        </div>
        <div className="notice notice-blue" style={{ marginTop: 12 }}>
          <Icon name="revoke" />
          <span>
            You can revoke it any time — from your dashboard, or by writing to the IRS. Representation needs a different form (2848), and we&apos;d
            always ask first.
          </span>
        </div>
      </fieldset>

      <fieldset className={s.group}>
        <legend className={s.legend}>Your signature</legend>
        {joint && (
          <p className={s.legendNote}>
            You&apos;re signing for yourself. {details.spouseFirst || "Your spouse"} will get their own signing link at {details.spouseEmail}.
          </p>
        )}
        <SignaturePad
          id="sig"
          signerName={biz ? `${expected}, ${details.title}` : expected}
          invalid={!!sigError}
          describedBy={sigError ? "sig-err" : undefined}
          onChange={(v) => {
            setSig(v);
            onSig(v?.dataUrl ?? null);
          }}
        />
        {sigError && (
          <p id="sig-err" role="alert" style={{ marginTop: 8, fontSize: 12.5, color: "var(--rose-ink)", fontWeight: 500 }}>
            {sigError}
          </p>
        )}

        <div className="form-grid" style={{ marginTop: 22 }}>
          <Field id="typed" label="Type your full name" error={errors.typed?.message} className="span-2" hint={`Must match: ${expected}`}>
            <input className="input" autoComplete="name" {...aria("typed", errors.typed?.message, true)} {...register("typed")} />
          </Field>
        </div>

        <div className={auth.checkField} style={{ marginTop: 18 }}>
          <label className="check">
            <input type="checkbox" {...register("consent")} aria-invalid={errors.consent ? true : undefined} />
            <span>
              {biz
                ? `I'm an officer of ${details.businessName || "this business"} with authority to sign for it. I authorize the designee to receive and inspect its confidential tax information for the tax matters above.`
                : "I authorize the designee to receive and inspect my confidential tax information for the tax matters above, and I agree my electronic signature is the same as signing by hand."}
            </span>
          </label>
          {errors.consent && (
            <p className="error" role="alert">
              {errors.consent.message}
            </p>
          )}
        </div>
      </fieldset>

      {submitError && (
        <div className="notice notice-rose" role="alert" style={{ marginTop: 20 }}>
          <Icon name="alert" />
          <span>{submitError}</span>
        </div>
      )}

      <NavRow
        onBack={onBack}
        busy={busy}
        next={
          busy ? (
            "Submitting securely…"
          ) : (
            <>
              <Icon name="pen" /> Sign and submit
            </>
          )
        }
      />
    </form>
  );
}

/* ====================================================================== */
/* 5 · submitted                                                          */
/* ====================================================================== */

export function StepDone({ filing, details, owedRange }: { filing: FilingType; details: Details; owedRange?: string | null }) {
  const joint = filing === "joint";
  const expedite = owesTenKOrMore(owedRange);
  const items: { cls: string; icon: React.ReactNode; title: string; text: string; when: string }[] = [
    { cls: s.lDone, icon: <Icon name="check" size={12} />, title: "Form 8821 signed", text: "We've checked it against the details you entered.", when: "Just now" },
    ...(joint
      ? [
          {
            cls: s.lWait,
            icon: <Icon name="mail" size={12} />,
            title: `Waiting on ${details.spouseFirst || "your spouse"}`,
            text: `We emailed a signing link to ${details.spouseEmail}. We'll remind them in 2 days.`,
            when: "Pending",
          },
        ]
      : []),
    { cls: s.lNow, icon: <b />, title: "Request sent to the IRS", text: "We fax your form to the IRS authorization unit.", when: "Within 1 business day" },
    { cls: "", icon: null, title: "Transcripts received", text: "The IRS releases your records for 2015–2024.", when: "3–5 business days" },
    { cls: "", icon: null, title: "Report ready", text: "An enrolled agent reviews it. We text you the moment it's yours.", when: "We'll text you" },
  ];

  return (
    <div role="status">
      <div className={s.doneMark}>
        <Icon name="check" size={26} />
      </div>
      <Head title={details.firstName ? `You're all set, ${details.firstName}` : "You're all set"}>
        {expedite ? (
          <>Your Form 8821 is in and your free report is on its way.</>
        ) : (
          <>Your signed Form 8821 is in. There&apos;s nothing else you need to do — here&apos;s what happens next.</>
        )}
      </Head>

      {expedite && (
        <section className={`${f.hot} ${s.offer}`} aria-labelledby="offer-title">
          <div className={f.hotHead}>
            <span className={f.hotFlag}>
              <i aria-hidden="true" /> Time-sensitive
            </span>
            <span className={f.hotPrice}>
              <b>{OFFER.expedite.priceLabel}</b>
              <small>one-time</small>
            </span>
          </div>
          <h2 id="offer-title" className={f.hotTitle}>
            You may already be in IRS collection
          </h2>
          <p className={f.hotText}>
            You told us you owe <b>{optLabel("owed", owedRange ?? "").replace(/^More/, "more")}</b>. A final notice gives you 30 days before the IRS
            can levy. Don&apos;t wait on your transcripts.
          </p>
          <ul className={f.hotGets}>
            {OFFER.expedite.includes.map((t) => (
              <li key={t}>
                <Icon name="check" size={15} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className={f.hotActions}>
            <Link href="/expedite" className={`btn btn-lg ${f.hotCta}`}>
              Expedite my case for {OFFER.expedite.priceLabel} <Icon name="arrow" />
            </Link>
            <Link href="/dashboard" className={f.hotSkip}>
              No thanks, continue free
            </Link>
          </div>
        </section>
      )}

      <h2 className={s.nextTitle}>What happens next</h2>
      <ol className={s.ltl}>
        {items.map((it) => (
          <li key={it.title} className={it.cls}>
            <i aria-hidden="true">{it.icon}</i>
            <div>
              <b className={s.t}>{it.title}</b>
              <p>{it.text}</p>
            </div>
            <em>{it.when}</em>
          </li>
        ))}
      </ol>
      {!expedite && (
        <div className="btn-row" style={{ marginTop: 36 }}>
          <Link href="/dashboard" className="btn btn-primary btn-lg">
            Go to my dashboard <Icon name="arrow" />
          </Link>
        </div>
      )}
      <p className="fine" style={{ marginTop: expedite ? 28 : 16 }}>
        A copy of your signed form is saved in your dashboard under Documents.
      </p>
    </div>
  );
}
