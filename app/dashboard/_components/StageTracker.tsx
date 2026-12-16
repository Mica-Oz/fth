import Icon from "@/app/ui/Icon";
import { stages, type Stage } from "@/app/lib/sample";
import { IS_LIVE } from "@/app/lib/fth/types";
import t from "./tracker.module.css";

/** Index of the last completed step for a given case stage (-1 = none). */
export const doneThrough = (stage: Stage) =>
  stage === "authorize" ? -1 : stage === "resign" ? 0 : stages.findIndex((s) => s.id === stage);

const AFTER = ["Right after you sign", "Within 1 business day", "Usually 3–5 business days", "1–2 days after that"];

export default function StageTracker({ stage, vertical = false }: { stage: Stage; vertical?: boolean }) {
  const done = doneThrough(stage);
  const blocked = stage === "resign";
  const allDone = done === stages.length - 1;
  return (
    <ol className={`${t.trk} ${vertical ? t.vert : ""}`}>
      {stages.map((s, i) => {
        const state = stage === "authorize" ? "next" : i <= done ? "done" : i === done + 1 && !allDone ? (blocked ? "block" : "now") : "next";
        // live mode has no per-step dates yet (sample dates are prototype-only)
        const date =
          stage === "authorize"
            ? AFTER[i]
            : state === "done"
              ? IS_LIVE ? "Done" : s.date.replace(/^Est\. /, "")
              : state === "now"
                ? "In progress"
                : state === "block"
                  ? "On hold"
                  : IS_LIVE ? AFTER[i] : s.date;
        return (
          <li key={s.id} className={`${t.step} ${t[state]}`} aria-current={state === "now" ? "step" : undefined}>
            <div className={t.bar} />
            <div className={t.k}>
              <i>{state === "done" ? <Icon name="check" size={10} /> : state === "block" ? <Icon name="alert" size={10} /> : null}</i>
              <span className="mono">{date}</span>
            </div>
            <h3>{s.title}</h3>
            <p>{state === "block" ? "Paused until you re-sign Form 8821." : s.detail}</p>
          </li>
        );
      })}
    </ol>
  );
}
