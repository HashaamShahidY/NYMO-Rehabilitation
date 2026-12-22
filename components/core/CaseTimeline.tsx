// Case timeline: the shared NYMO signature element, set to the five stages in the
// NYMO Rehabilitation brief: referral, assessment, goals, reviews and reports.
// Accessibility (brief): overdue dates are shown with words and an icon, never colour alone,
// and each stage says in words whether it is done, current or still to come.
// Dates use a fixed made-up "today" so the server and browser always agree.
import { Icon } from "./Icon";

export const CT_TODAY = "2026-12-21";
export const CT_STEPS = ["Referral", "Assessment", "Goals", "Reviews", "Reports"] as const;

const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const toDate = (iso: string) => new Date(iso + "T12:00:00Z");
export const fmt = (iso: string, year = false, day = false) => {
  const d = toDate(iso);
  return `${day ? D[d.getUTCDay()] + " " : ""}${d.getUTCDate()} ${M[d.getUTCMonth()]}${year ? " " + d.getUTCFullYear() : ""}`;
};
export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 864e5);

export type DueState = "ok" | "soon" | "late" | "hold";
/** Due-date status in words: overdue, due soon (7 days or fewer) or on track. */
export function dueStatus(due: string, today = CT_TODAY): { state: DueState; text: string } {
  const left = daysBetween(today, due);
  if (left < 0) return { state: "late", text: `Overdue by ${-left} ${-left === 1 ? "day" : "days"}` };
  if (left === 0) return { state: "soon", text: "Due today" };
  if (left <= 7) return { state: "soon", text: `Due in ${left} ${left === 1 ? "day" : "days"}` };
  return { state: "ok", text: `On track · ${left} days left` };
}

const STATE_ICON: Record<DueState, "check" | "alert" | "history"> = { ok: "check", soon: "history", late: "alert", hold: "history" };
export function StatusPill({ state, text }: { state: DueState; text: string }) {
  return <span className={`sw-status s-${state}`}><Icon name={STATE_ICON[state]} />{text}</span>;
}

/**
 * The timeline. `dates` = one short label per stage ("25 Nov", "Due 15 Jan", "" for none).
 * `at` = index of the current stage (earlier stages are done). `late` marks the current stage
 * as overdue (shown with an icon and the word "overdue").
 */
export function CaseTimeline({ dates, at, late = false, compact = false }: { dates: string[]; at: number; late?: boolean; compact?: boolean }) {
  const p = Math.max(0, Math.min(1, at / (CT_STEPS.length - 1)));
  return (
    <ol className={`ctl${compact ? " compact" : ""}`} style={{ ["--p" as string]: p, ["--n" as string]: CT_STEPS.length }} aria-label="Case timeline">
      {CT_STEPS.map((label, i) => {
        const state = i < at ? "done" : i === at ? (late ? "now late" : "now") : "later";
        const words = i < at ? "done" : i === at ? (late ? "current stage, overdue" : "current stage") : "to come";
        return (
          <li key={label} className={state} {...(i === at ? { "aria-current": "step" as const } : {})}>
            <span className="ctl-dot" aria-hidden="true">{i < at ? <Icon name="check" /> : i === at && late ? <Icon name="alert" /> : null}</span>
            <b>{label}</b>
            {dates[i] ? <small>{dates[i]}</small> : null}
            <span className="sr">, {words}</span>
          </li>
        );
      })}
    </ol>
  );
}
