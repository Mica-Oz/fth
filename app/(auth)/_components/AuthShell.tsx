import Link from "next/link";
import Logo from "@/app/ui/Logo";
import Icon from "@/app/ui/Icon";
import { specialist } from "@/app/lib/sample";
import s from "./auth.module.css";

/**
 * Focused auth / onboarding shell. Left: the task on white. Right: a sticky
 * midnight panel for reassurance and a live preview. Under 960px the panel
 * collapses into a compact dark strip at the top (`strip`).
 */
export default function AuthShell({
  children,
  aside,
  strip,
  wide = false,
  topRight,
}: {
  children: React.ReactNode;
  aside: React.ReactNode;
  strip?: React.ReactNode;
  wide?: boolean;
  topRight?: React.ReactNode;
}) {
  return (
    <div className={`${s.shell} ${wide ? s.shellWide : ""}`}>
      <div className={s.main}>
        <header className={s.top}>
          <Logo />
          <div className={s.topRight}>{topRight ?? <HelpLine />}</div>
        </header>
        <main className={s.body}>
          <div className={`${s.inner} ${wide ? s.innerWide : ""}`}>{children}</div>
        </main>
        <footer className={s.foot}>
          <p className="fine">FreeTaxHistory is a private company and is not affiliated with the IRS.</p>
          <p className="fine">
            <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
          </p>
        </footer>
      </div>

      <aside className={s.aside} aria-label="About this step">
        <div className={`on-dark ${s.asideDark}`}>
          <div className="glow" />
          <div className={s.asideIn}>
            <div className={s.asideTop}>
              <span className={s.secure}>
                <Icon name="lock" size={14} /> Encrypted connection
              </span>
            </div>
            <div className={s.asideContent}>{aside}</div>
          </div>
          <div className={s.strip}>
            <div className={s.stripTop}>
              <Logo dark />
              <a href={`tel:${specialist.phone.replace(/\D/g, "")}`} className={s.stripHelp} aria-label={`Call us at ${specialist.phone}`}>
                <Icon name="phone" size={15} />
              </a>
            </div>
            {strip}
          </div>
        </div>
      </aside>
    </div>
  );
}

export function HelpLine() {
  return (
    <>
      <span className={s.helpText}>Questions?</span>
      <a href={`tel:${specialist.phone.replace(/\D/g, "")}`} className="mono">
        {specialist.phone}
      </a>
    </>
  );
}

/** Dark-panel vertical timeline. */
export function Timeline({
  items,
}: {
  items: { title: React.ReactNode; detail?: React.ReactNode; meta?: React.ReactNode; state: "done" | "now" | "next" }[];
}) {
  return (
    <ol className={s.tl}>
      {items.map((it, i) => (
        <li key={i} className={s[`tl_${it.state}`]} aria-current={it.state === "now" ? "step" : undefined}>
          <i aria-hidden="true">{it.state === "done" ? <Icon name="check" size={11} /> : it.state === "now" ? <b /> : null}</i>
          <div>
            <div className={s.tlTitle}>
              <span>{it.title}</span>
              {it.meta ? <em>{it.meta}</em> : null}
            </div>
            {it.detail ? <p>{it.detail}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Small reassurance rows at the bottom of the dark panel. */
export function Assurances({ items }: { items: { icon: string; text: React.ReactNode }[] }) {
  return (
    <ul className={s.assure}>
      {items.map((a, i) => (
        <li key={i}>
          <Icon name={a.icon} size={16} />
          <span>{a.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Compact mobile strip line: "Step 2 of 4 · Verify your phone" */
export function StripLine({ step, title, note, children }: { step?: string; title: string; note?: string; children?: React.ReactNode }) {
  return (
    <div className={s.stripLine}>
      <div>
        {step ? <span className={s.stripStep}>{step}</span> : null}
        <b>{title}</b>
      </div>
      {note ? (
        <p>
          <Icon name="lock" size={12} /> {note}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export function Field({
  id,
  label,
  error,
  hint,
  children,
  className = "",
  aside,
}: {
  id: string;
  label: React.ReactNode;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className={`field ${s.fieldTop} ${className}`}>
      <div className={s.labelRow}>
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      {children}
      {error ? (
        <p className="error" id={`${id}-err`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** aria props for an input inside <Field> */
export const aria = (id: string, error?: string, hasHint = false) => ({
  id,
  "aria-invalid": error ? (true as const) : undefined,
  "aria-describedby": error ? `${id}-err` : hasHint ? `${id}-hint` : undefined,
});
