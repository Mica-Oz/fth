"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Icon from "@/app/ui/Icon";
import { useFth, type Plan } from "@/app/lib/fth";
import { OFFER, fmtDate, owesTenKOrMore } from "@/app/lib/sample";
import AuthShell, { Assurances, Field, StripLine, Timeline, aria } from "../_components/AuthShell";
import { digits, loadDraft, SIGNUP_KEY, type SignupDraft } from "../_components/format";
import auth from "../_components/auth.module.css";
import f from "../_components/funnel.module.css";
import { track } from "@/app/lib/track";

/* ---------- card helpers ---------- */
const formatCard = (v: string) =>
  digits(v)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

const formatExp = (v: string) => {
  const d = digits(v).slice(0, 4);
  return d.length < 3 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
};

function luhn(num: string) {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (dbl) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function brand(num: string) {
  const d = digits(num);
  if (/^4/.test(d)) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "MC";
  if (/^3[47]/.test(d)) return "AMEX";
  if (/^6(011|5)/.test(d)) return "DISC";
  return "";
}

function expValid(v: string) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return false;
  const mm = Number(m[1]);
  const yy = 2000 + Number(m[2]);
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1);
}

const schema = z.object({
  name: z.string().trim().min(2, "Enter the name on your card"),
  card: z
    .string()
    .refine((v) => digits(v).length >= 15, "Enter the full card number")
    .refine((v) => luhn(digits(v)), "That card number doesn't look right — check the digits"),
  exp: z.string().min(1, "Enter the expiry date").refine(expValid, "Use MM/YY, and the card must not be expired"),
  cvc: z.string().regex(/^\d{3,4}$/, "Enter the 3 or 4 digit code"),
  zip: z.string().regex(/^\d{5}$/, "Enter a 5-digit ZIP code"),
});
type CardForm = z.infer<typeof schema>;

export default function Checkout() {
  const proto = useFth();
  const live = proto.mode === "live";
  const router = useRouter();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState("");
  const [cancelled, setCancelled] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CardForm>({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: { name: "", card: "", exp: "", cvc: "", zip: "" } });

  // plan comes from ?plan= on mount (keeps the page statically exportable)
  useEffect(() => {
    if (!proto.ready || plan) return;
    const qs = new URLSearchParams(window.location.search);
    const q = qs.get("plan");
    setCancelled(qs.get("cancelled") === "1");
    setPlan(q === "expedite" || q === "unlock" ? q : proto.stage !== "ready" && owesTenKOrMore(proto.owedRange) ? "expedite" : "unlock");
    const su = loadDraft<SignupDraft>(SIGNUP_KEY);
    const nm = `${su.firstName ?? ""} ${su.lastName ?? ""}`.trim();
    if (nm) setValue("name", nm);
  }, [proto.ready, proto.stage, proto.owedRange, plan, setValue]);

  const offer = plan ? OFFER[plan] : null;
  const cardVal = watch("card");

  /** Prototype: records the purchase locally. Live: redirects to the payment partner's hosted page. */
  const pay = async (card?: { last4: string }) => {
    if (!plan) return;
    setBusy(true);
    setPayError("");
    track("checkout_started", { plan });
    const r = await proto.startCheckout(plan, card);
    if (!r.ok) {
      setBusy(false);
      setPayError(r.error);
      return;
    }
    router.push("/book?from=checkout");
  };
  const onSubmit = (v: CardForm) => pay({ last4: digits(v.card).slice(-4) });

  const card = register("card");
  const exp = register("exp");
  const cvc = register("cvc");
  const zip = register("zip");

  const aside = (
    <>
      <h2 className={auth.asideTitle}>{plan === "unlock" ? "Your full report, then a plan" : "A specialist on your case this week"}</h2>
      <p className={auth.asideLede}>
        {plan === "unlock"
          ? "Pay once and every year of your report opens up. Then book a meeting to talk it through."
          : "Pay once, pick a time to talk, and your specialist gets started."}
      </p>
      <div className={auth.asideBlock}>
        <div className={auth.asideLabel}>After you pay</div>
        <Timeline
          items={
            plan === "unlock"
              ? [
                  { state: "now", title: `Pay ${offer?.priceLabel ?? ""}`, meta: "1 min" },
                  { state: "next", title: "Your full report unlocks", detail: "Every year, every notice, your options." },
                  { state: "next", title: "Book your strategy call", detail: "30 minutes, by phone." },
                ]
              : [
                  { state: "now", title: `Pay ${offer?.priceLabel ?? ""}`, meta: "1 min" },
                  { state: "next", title: "Book your strategy call", detail: "30 minutes, by phone." },
                  { state: "next", title: "Hold requested", detail: "The IRS decides whether to grant it and for how long." },
                ]
          }
        />
      </div>
      <Assurances
        items={[
          { icon: "lock", text: "Payments are processed by our payment partner. We never store your full card number." },
          { icon: "card", text: "One-time charge. No subscription." },
        ]}
      />
    </>
  );

  if (!proto.ready || !plan || !offer) {
    return <AuthShell aside={aside} strip={<StripLine title="Checkout" />}>{null}</AuthShell>;
  }

  const p = proto.purchase;

  return (
    <AuthShell aside={aside} strip={<StripLine title={offer ? `Checkout · ${offer.priceLabel}` : "Checkout"} note={live ? "Secure checkout with our payment partner" : "Prototype checkout — no card is charged"} />}>
      {p ? (
        <div role="status">
          <div className={f.markMint}>
            <Icon name="check" size={26} />
          </div>
          <div className={f.head}>
            <h1>You&apos;re all set</h1>
            <p>You&apos;ve already paid for {OFFER[p.plan].name.toLowerCase()}. There&apos;s nothing more to buy.</p>
          </div>
          <div className={f.rows}>
            <div>
              <span>Receipt</span>
              <b className="mono">{p.receiptId}</b>
            </div>
            <div>
              <span>Paid</span>
              <b className="mono">{fmtDate(p.paidAt.slice(0, 10))}</b>
            </div>
            {p.cardLast4 && (
              <div>
                <span>Card</span>
                <b className="mono">•••• {p.cardLast4}</b>
              </div>
            )}
            <div>
              <span>Amount</span>
              <b className="mono">${p.amount.toFixed(2)}</b>
            </div>
          </div>
          <div className="btn-row" style={{ marginTop: 28 }}>
            {!proto.consult && (
              <Link href="/book" className="btn btn-primary btn-lg">
                Book your strategy call <Icon name="arrow" />
              </Link>
            )}
            <Link href="/dashboard" className={`btn ${proto.consult ? "btn-primary" : "btn-secondary"} btn-lg`}>
              Go to my dashboard
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className={f.head}>
            <h1>Checkout</h1>
            <p>{offer.headline}. One payment, nothing recurring.</p>
          </div>

          {cancelled ? (
            <div className={`notice notice-blue ${f.banner}`} role="status">
              <Icon name="info" />
              <span>
                <b>Payment cancelled.</b> You weren&apos;t charged. You can try again below, or keep your free report.
              </span>
            </div>
          ) : !live ? (
            <div className={`notice notice-amber ${f.banner}`}>
              <Icon name="info" />
              <span>
                <b>Prototype checkout — no card is charged.</b> Use any valid test number, like 4242 4242 4242 4242.
              </span>
            </div>
          ) : null}

          <section className={f.order} aria-labelledby="order-title">
            <div className={f.orderTop}>
              <div>
                <b id="order-title">{offer.name}</b>
                <small>Legal Tax Defense · one-time</small>
              </div>
              <span className={`mono ${f.amt}`}>{offer.priceLabel}.00</span>
            </div>
            <div className={f.orderBody}>
              <ul className={f.checks}>
                {offer.includes.map((t) => (
                  <li key={t}>
                    <Icon name="check" size={16} />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={f.orderTotal}>
              <span>
                Total<small>one-time</small>
              </span>
              <span>{offer.priceLabel}.00</span>
            </div>
          </section>

          {live ? (
            <div>
              {payError && (
                <div className="notice notice-rose" role="alert" style={{ marginTop: 24 }}>
                  <Icon name="alert" />
                  <span>{payError}</span>
                </div>
              )}
              <button type="button" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 24 }} disabled={busy} aria-live="polite" onClick={() => pay()}>
                {busy ? (
                  <>
                    <span className={f.spin} aria-hidden="true" /> Opening secure checkout…
                  </>
                ) : (
                  <>
                    <Icon name="lock" /> Continue to secure payment
                  </>
                )}
              </button>
              <p className={f.secure}>
                <Icon name="shieldCheck" size={16} />
                <span>You&apos;ll enter your card on our payment partner&apos;s page; we never see or store your card number.</span>
              </p>
              <p className={`fine ${f.fine}`}>{plan === "unlock" ? OFFER.unlockFine : OFFER.fine}</p>
            </div>
          ) : (
          <>
          <div className={f.wallets}>
            <button type="button" className={`${f.wallet} ${f.walletDark}`} disabled={busy} onClick={() => pay()} aria-label="Pay with Apple Pay">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
              </svg>
              Pay
            </button>
            <button type="button" className={f.wallet} disabled={busy} onClick={() => pay()} aria-label="Pay with Google Pay">
              <svg viewBox="0 0 48 48" width="19" height="19" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              Pay
            </button>
          </div>
          <div className={f.or}>
            <span>or pay with card</span>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Card details">
            <fieldset className={f.fs} disabled={busy}>
              <legend className={f.legend}>
                Card details <small>All fields required</small>
              </legend>
              <div className={auth.stack}>
                <Field id="cc-name" label="Name on card" error={errors.name?.message}>
                  <input className="input" autoComplete="cc-name" {...aria("cc-name", errors.name?.message)} {...register("name")} />
                </Field>
                <Field id="cc-number" label="Card number" error={errors.card?.message}>
                  <div className={f.cardWrap}>
                    <input
                      className="input mono"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      {...aria("cc-number", errors.card?.message)}
                      {...card}
                      onChange={(e) => {
                        e.target.value = formatCard(e.target.value);
                        card.onChange(e);
                      }}
                    />
                    <span className={f.cardBrand} aria-hidden="true">
                      {brand(cardVal)}
                    </span>
                  </div>
                </Field>
                <div className={f.grid3}>
                  <Field id="cc-exp" label="Expiry" error={errors.exp?.message}>
                    <input
                      className="input mono"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      {...aria("cc-exp", errors.exp?.message)}
                      {...exp}
                      onChange={(e) => {
                        e.target.value = formatExp(e.target.value);
                        exp.onChange(e);
                      }}
                    />
                  </Field>
                  <Field id="cc-csc" label="CVC" error={errors.cvc?.message}>
                    <input
                      className="input mono"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                      maxLength={4}
                      {...aria("cc-csc", errors.cvc?.message)}
                      {...cvc}
                      onChange={(e) => {
                        e.target.value = digits(e.target.value).slice(0, 4);
                        cvc.onChange(e);
                      }}
                    />
                  </Field>
                  <Field id="cc-zip" label="Billing ZIP" error={errors.zip?.message}>
                    <input
                      className="input mono"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="78745"
                      maxLength={5}
                      {...aria("cc-zip", errors.zip?.message)}
                      {...zip}
                      onChange={(e) => {
                        e.target.value = digits(e.target.value).slice(0, 5);
                        zip.onChange(e);
                      }}
                    />
                  </Field>
                </div>
              </div>
            </fieldset>

            {payError && (
              <div className="notice notice-rose" role="alert" style={{ marginTop: 24 }}>
                <Icon name="alert" />
                <span>{payError}</span>
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 24 }} disabled={busy} aria-live="polite">
              {busy ? (
                <>
                  <span className={f.spin} aria-hidden="true" /> Processing payment…
                </>
              ) : (
                <>
                  <Icon name="lock" /> Pay {offer?.priceLabel}.00
                </>
              )}
            </button>
            <p className={f.secure}>
              <Icon name="shieldCheck" size={16} />
              <span>Payments are processed by our payment partner; we never store your full card number.</span>
            </p>
            <p className={`fine ${f.fine}`}>{plan === "unlock" ? OFFER.unlockFine : OFFER.fine}</p>
          </form>
          </>
          )}

          <p className={auth.alt}>
            Changed your mind? <Link href="/dashboard">Continue with my free report</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
