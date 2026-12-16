"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { specialist, taxpayer } from "@/app/lib/sample";
import AuthShell, { Assurances, Field, StripLine, Timeline, aria } from "../../_components/AuthShell";
import SignaturePad, { type Signature } from "../../_components/SignaturePad";
import auth from "../../_components/auth.module.css";
import st from "../start.module.css";
import s from "./resign.module.css";

const schemaFor = (NAME: string) => z.object({
  typed: z
    .string()
    .trim()
    .min(1, "Type your full name")
    .refine((v) => v.replace(/\s+/g, " ").toLowerCase() === NAME.toLowerCase(), `Type your name exactly as the IRS has it: ${NAME}`),
  consent: z.literal(true, { errorMap: () => ({ message: "Please confirm to sign" }) }),
});
type Inputs = z.input<ReturnType<typeof schemaFor>>;

export default function Resign() {
  const router = useRouter();
  const proto = useFth();
  const NAME = proto.user.fullName || taxpayer.fullName;
  const schema = useMemo(() => schemaFor(NAME), [NAME]);
  const [sig, setSig] = useState<Signature>(null);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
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
      ? "This still looks like initials. Please sign your full first and last name."
      : undefined;

  const submit = handleSubmit(async (v) => {
    if (sigError || !sig) return;
    setBusy(true);
    setSubmitError("");
    if (proto.demo) {
      // prototype: jump straight back to "sent"
      await new Promise((r) => window.setTimeout(r, 900));
      proto.demo.set({ stage: "sent", signedIn: true, phoneVerified: true });
      return router.push("/dashboard");
    }
    const r = await proto.submit8821({ filing: proto.filingType, owedRange: proto.owedRange, signature: sig.dataUrl, typedName: v.typed.trim() });
    if (!r.ok) {
      setBusy(false);
      setSubmitError(r.error);
      return;
    }
    router.push("/dashboard");
  });

  const aside = (
    <>
      <h2 className={auth.asideTitle}>A quick fix, and you keep your place</h2>
      <p className={auth.asideLede}>
        Returned forms are common — the IRS reviews signatures by hand. Once you re-sign, we fax it again the same business day.
      </p>
      <div className={auth.asideBlock}>
        <div className={auth.asideLabel}>Your request</div>
        <Timeline
          items={[
            { state: "done", title: "Form 8821 signed", meta: "Dec 2" },
            { state: "done", title: "Sent to the IRS", meta: "Dec 3" },
            { state: "now", title: "Returned — signature needed", detail: "Sign again on this page.", meta: "Dec 4" },
            { state: "next", title: "Sent to the IRS again", detail: "Same business day.", meta: "Today" },
            { state: "next", title: "Transcripts received", meta: "3–5 days" },
          ]}
        />
      </div>
      <Assurances
        items={[
          { icon: "doc", text: "Your details are unchanged — only the signature is new." },
          { icon: "phone", text: <>Questions? {specialist.name}, {specialist.title}, at <span style={{ whiteSpace: "nowrap" }}>{specialist.phone}</span>.</> },
        ]}
      />
    </>
  );

  return (
    <AuthShell aside={aside} wide strip={<StripLine title="Re-sign your Form 8821" note="Takes about a minute" />}>
      {proto.ready && proto.stage !== "resign" && (
        <div className="notice notice-blue" style={{ marginBottom: 24 }}>
          <Icon name="info" />
          <span>Prototype: this page appears when the IRS returns a form. Your demo case isn&apos;t in that state right now.</span>
        </div>
      )}

      <div className={st.head}>
        <span className="chip chip-amber" style={{ marginBottom: 18 }}>
          <Icon name="alert" /> Action needed
        </span>
        <h1>Please sign your Form 8821 again</h1>
        <p>
          The IRS returned your authorization on <b>December 4</b> without processing it. Nothing is wrong with your account — we just need a
          signature they&apos;ll accept.
        </p>
      </div>

      <section className={`tile ${s.issue}`} aria-labelledby="why">
        <div className={s.issueHead}>
          <span className={s.issueIc}>
            <Icon name="alert" size={18} />
          </span>
          <div>
            <h2 id="why" className="h4">
              Why it came back: signature didn&apos;t match the name on file
            </h2>
            <p className="small" style={{ marginTop: 4 }}>
              IRS Centralized Authorization File unit · returned Dec 4, 2026
            </p>
          </div>
        </div>
        <div className={s.compare}>
          <figure className={s.was}>
            <figcaption>What we sent</figcaption>
            <svg viewBox="22 0 90 60" preserveAspectRatio="xMinYMid meet" aria-label="Previous signature: a short mark resembling initials" role="img">
              <path d="M30 40c6-16 12-22 14-16s-6 20 0 18 10-22 16-22-4 18 4 18" fill="none" stroke="#0A1763" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <p>
              <Icon name="close" size={13} /> Reads as initials, not &ldquo;{NAME}&rdquo;
            </p>
          </figure>
          <figure className={s.need}>
            <figcaption>What the IRS needs</figcaption>
            <svg viewBox="0 0 260 60" preserveAspectRatio="xMinYMid meet" aria-label="Example: a full-name signature" role="img">
              <path
                d="M8 42c14-22 22-30 28-24s-8 26-2 26 14-30 22-30-6 26 2 26 10-16 16-16 2 14 10 14 12-18 20-18-2 16 8 16c12 0 22-14 34-14s8 10 18 10 22-10 40-12 28 2 40 0"
                fill="none"
                stroke="#0A1763"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <p>
              <Icon name="check" size={13} /> Your full name, the way you sign checks
            </p>
          </figure>
        </div>
      </section>

      <form onSubmit={submit} noValidate>
        <fieldset className={st.group} style={{ marginTop: 32, paddingTop: 0, borderTop: 0 }}>
          <legend className={st.legend}>
            Sign again
            <small>Same form, same details</small>
          </legend>
          <dl className={s.same}>
            <div>
              <dt>Taxpayer</dt>
              <dd>{NAME}</dd>
            </div>
            <div>
              <dt>SSN</dt>
              <dd className="mono">•••-••-{proto.user.ssnLast4}</dd>
            </div>
            <div>
              <dt>Tax matters</dt>
              <dd className="mono">Income · 1040 · 2015–2024</dd>
            </div>
          </dl>

          <SignaturePad
            id="sig"
            signerName={NAME}
            invalid={!!sigError}
            describedBy={sigError ? "sig-err" : undefined}
            onChange={setSig}
          />
          {sigError && (
            <p id="sig-err" role="alert" style={{ marginTop: 8, fontSize: 12.5, color: "var(--rose-ink)", fontWeight: 500 }}>
              {sigError}
            </p>
          )}

          <div className="form-grid" style={{ marginTop: 22 }}>
            <Field id="typed" label="Type your full name" error={errors.typed?.message} className="span-2" hint={`Must match: ${NAME}`}>
              <input className="input" autoComplete="name" {...aria("typed", errors.typed?.message, true)} {...register("typed")} />
            </Field>
          </div>
          <div className={auth.checkField} style={{ marginTop: 18 }}>
            <label className="check">
              <input type="checkbox" {...register("consent")} aria-invalid={errors.consent ? true : undefined} />
              <span>
                I authorize the designee to receive and inspect my confidential tax information for the tax matters above, and I agree my
                electronic signature is the same as signing by hand.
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

        <div className={st.nav}>
          <span className="fine">
            Something else changed, like your address? Call {specialist.phone}.
          </span>
          <div className="btn-row">
            <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
              {busy ? (
                "Sending to the IRS…"
              ) : (
                <>
                  <Icon name="pen" /> Re-sign and send
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </AuthShell>
  );
}
