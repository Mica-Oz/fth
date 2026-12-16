import type { FilingType } from "@/app/lib/proto";
import { ssnLast4, digits } from "../_components/format";
import { ENTITY, signerName, taxMatters, type Details } from "./model";
import s from "./start.module.css";

/** Live, plain-English rendering of the Form 8821 being filled in. Lives in the dark panel. */
export default function Preview8821({
  filing,
  d,
  sig,
  status,
}: {
  filing: FilingType;
  d: Partial<Details>;
  sig?: string | null;
  status: "draft" | "ready" | "signed";
}) {
  const name = signerName(d);
  const addr = [d.street, d.apt].filter(Boolean).join(", ");
  const cityLine = [d.city, [d.state, d.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const biz = filing === "business";
  const ein = digits(d.ein ?? "");

  return (
    <div className={`glass ${s.pv}`} aria-live="polite" aria-label="Form 8821 preview">
      <div className={s.pvHead}>
        <div>
          <b>Form 8821</b>
          <small>Tax Information Authorization</small>
        </div>
        {status === "signed" ? (
          <span className="chip chip-sky-d">Signed</span>
        ) : status === "ready" ? (
          <span className="chip chip-blue-d">Ready to sign</span>
        ) : (
          <span className="chip chip-blue-d" style={{ opacity: 0.8 }}>
            Draft
          </span>
        )}
      </div>

      <div className={s.pvLine}>
        <span className={s.pvKey}><span>Line 1</span>Taxpayer</span>
        <span className={s.pvVal}>
          {biz ? (
            <>
              {d.businessName ? d.businessName : <span className={s.pvMuted}>Business name</span>}
              <span className={`mono ${s.pvSub}`}>
                EIN {ein.length === 9 ? `••-•••${ein.slice(5)}` : "••-•••••••"}
              </span>
            </>
          ) : (
            <>
              {name || <span className={s.pvMuted}>Your legal name</span>}
              <span className="mono" style={{ display: "block" }}>
                SSN {ssnLast4(d.ssn ?? "")}
              </span>
            </>
          )}
          {addr || cityLine ? (
            <span className={s.pvSub}>
              {addr}
              {addr && cityLine ? ", " : ""}
              {cityLine}
            </span>
          ) : null}
        </span>
      </div>

      {filing === "joint" && (
        <div className={s.pvLine}>
          <span className={s.pvKey}><span>Line 1</span>Spouse</span>
          <span className={s.pvVal}>
            {signerName({ firstName: d.spouseFirst, lastName: d.spouseLast }) || <span className={s.pvMuted}>Spouse&apos;s legal name</span>}
            <span className={s.pvSub}>Signs a separate Form 8821 by email link</span>
          </span>
        </div>
      )}

      <div className={s.pvLine}>
        <span className={s.pvKey}><span>Line 2</span>Designee</span>
        <span className={s.pvVal}>
          FreeTaxHistory&apos;s reviewing enrolled agent
          <span className={s.pvSub}>Receives transcripts only</span>
        </span>
      </div>

      <div className={s.pvLine}>
        <span className={s.pvKey}><span>Line 3</span>Tax matters</span>
        <span className={s.pvVal}>
          <table className={s.pvTable}>
            <thead>
              <tr>
                <th>Type</th>
                <th>Form</th>
                <th>Years</th>
              </tr>
            </thead>
            <tbody>
              {taxMatters(filing, d).map((m) => (
                <tr key={m.form}>
                  <td>{m.type}</td>
                  <td>{m.form}</td>
                  <td>{m.years}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {biz && d.entityType ? <span className={s.pvSub}>{ENTITY.find((e) => e.id === d.entityType)?.label}</span> : null}
        </span>
      </div>

      <div className={s.pvLine}>
        <span className={s.pvKey}><span>Line 7</span>Signature</span>
        <span className={s.pvVal}>
          <span className={s.pvSig}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {sig ? <img src={sig} alt="Your signature" /> : status === "signed" ? <span>Signed electronically</span> : <span className={s.pvMuted}>Not signed yet</span>}
          </span>
          <span className={s.pvSigMeta}>
            <span>
              {name || "Taxpayer"}
              {biz && d.title ? `, ${d.title}` : ""}
            </span>
            <span className="mono">{sig || status === "signed" ? "Today" : "—"}</span>
          </span>
        </span>
      </div>
    </div>
  );
}
