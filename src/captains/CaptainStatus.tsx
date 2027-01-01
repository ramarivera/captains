import { useEffect, useId, useRef, useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  HourglassIcon,
  MessageSquareWarningIcon,
  ShipWheelIcon,
  XIcon,
} from "lucide-react";
import "./captainStatus.css";

// This is an aggregate, read-only view. A remote desktop must contact the writer.
const base =
  import.meta.env.VITE_CAPTAIN_STATUS_BASE ||
  "https://workbench.xalda-procyon.ts.net:47681";
type Summary = {
  project: string;
  pending: number;
  workers: number;
  session: number;
  health: string;
  // Optional aggregate signals. Legacy writers report health and totals only.
  complaints?: number;
  complaintCategory?: string;
  stuckWorkers?: number;
  stuckMinutes?: number;
  scores: { role: string; category: string; rate: number | null }[];
};

// The desktop can disappear without changing any timers, deliveries or worker assignments.
function useStatus() {
  const [data, setData] = useState<Summary[] | null>();
  useEffect(() => {
    const abort = new AbortController();
    let latest = 0;
    async function read() {
      const attempt = ++latest;
      try {
        const res = await fetch(new URL("/v1/status", base), {
          cache: "no-store",
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(15000)]),
        });
        if (!res.ok) throw Error("offline");
        const next = await res.json();
        if (!abort.signal.aborted && attempt === latest) setData(next);
      } catch {
        if (!abort.signal.aborted && attempt === latest) setData(null);
      }
    }
    void read();
    const timer = setInterval(read, 30000);
    return () => {
      clearInterval(timer);
      abort.abort();
    };
  }, []);
  return data;
}

type State = "flagged" | "stuck" | "paused" | "running";

function stateOf(row: Summary): State {
  if (row.complaints) return "flagged";
  if (row.stuckWorkers) return "stuck";
  return row.health === "running" ? "running" : "paused";
}

function count(n: number, label: string) {
  return `${n} ${label}${n === 1 ? "" : "s"}`;
}

function summary(row: Summary) {
  const alerts = [];
  if (row.complaints) alerts.push(count(row.complaints, "complaint"));
  if (row.stuckWorkers) {
    const age = row.stuckMinutes ? ` for ${row.stuckMinutes} min` : "";
    alerts.push(`${count(row.stuckWorkers, "worker")} stuck${age}`);
  }
  if (row.health !== "running" || alerts.length === 0) {
    alerts.push(row.health.charAt(0).toUpperCase() + row.health.slice(1));
  }
  return alerts.join(" · ");
}

function Details({ row }: { row: Summary }) {
  const measured = row.scores.filter((score) => score.rate !== null);
  return (
    <div className="captain-facts">
      {count(row.workers, "worker")} · {row.pending} pending · Session{" "}
      {row.session}
      {measured.map(({ role, category, rate }) => (
        <div key={role + category}>
          {role} · {category.replaceAll("-", " ")}{" "}
          {Math.round(Number(rate) * 100)}%
        </div>
      ))}
    </div>
  );
}

const signals = {
  flagged: MessageSquareWarningIcon,
  stuck: HourglassIcon,
  paused: CircleAlertIcon,
  running: CheckIcon,
};

// The sky follows the most urgent project. The stripes and lamp stay legible in all three skies.
function Beacon() {
  return (
    <svg
      className="beacon"
      aria-hidden="true"
      viewBox="0 0 480 280"
      fill="#211f42"
    >
      <circle cx="309" cy="145" r="115" fill="#ffe698" />
      <path
        d="M37 118h110l-15-6h-15l-12-5H90l-12 5H63zm335-45h130v-9h-33l-19-9h-12l-23 11h-25zm-258 87h103l-12-6h-16l-19-8h-12l-18 9h-13z"
        fill="#fff1ba"
        opacity=".77"
      />
      <path
        d="M335 74 52 44l-22 8 305 29zM355 75l135-43v43l-135 7z"
        fill="#fff4c2"
      />
      <path d="M108 94q8-9 19-4 3-10 15-12-10 6-12 18-11-6-22-2zm50-53q10-8 22-4 4-9 17-11-12 7-14 17-12-6-25-2zm25 58q8-7 14-4 4-7 11-7-8 5-9 12-9-5-16-1zM405 115q10-10 21-6 7-12 18-12-9 5-15 18-12-5-24 0z" />
      <path
        d="M18 264l68-46 20 1 36-19 25 3 65-30 20 4 25-16 13 3 49-28 48 10 54-19 39 7v146H18z"
        fill="#a44664"
        opacity=".58"
      />
      <path
        d="M55 264l63-28 81-27 53 7 28-13 9-27 28-16 71-9 32 19 24-3 36-27v140H21z"
        fill="#413057"
      />
      <path d="M326 87h35l10 121h-57z" fill="#fff3cd" />
      <path
        d="m325 100 37 10 2 22-41-12zm-5 46 46 11 2 23-50-13z"
        fill="#eb4350"
      />
      <path d="M346 87h15l10 121h-22z" opacity=".3" />
      <path d="M335 136h5v9h-5zm-4 44h7v13h-7zM318 86h51v6h-51zM325 65h37v21h-37z" />
      <path d="M329 68h8v15h-8zm11 0h8v15h-8zm11 0h7v15h-7z" fill="#ffe194" />
      <path d="m319 65 24-17 25 17zM342 34h3v17h-3z" />
      <circle cx="343.5" cy="35" r="3" />
      <path
        d="M319 78v9m49-9v9m-49-9h49"
        fill="none"
        stroke="#211f42"
        strokeWidth="2"
      />
      <path d="M255 207v-23h47v23zm118-5v-26h33v26z" fill="#ffd7a1" />
      <path d="M249 185l19-16h25l16 16zm118-8 20-16 22 16zm-105 15h6v12h-6zm14 0h6v8h-6zm104-8h6v10h-6z" />
      <path d="M0 280q16-14 73-19l34-14 45 4 17-14 39-5 36-30 32-6 21 3 21-11 60 8 36-7 47 7 19-20v101z" />
      <path
        d="m317 193-23 22-53 4 10-10 31-6 15 1zm117 6-24 6-16 14-35 2 21-14z"
        fill="#584564"
      />
      <path
        d="M57 266q52 2 96-3 61-7 81-34-4 17-21 25 61-1 116-21 55-17 86 13-38-16-82 9 99 5 147-25v50H0z"
        fill="#525aa0"
      />
      <path
        d="M78 272q120 2 179-17-12 8-29 12 59 0 103-13 45-13 80-8-35-22-88-4-48 18-114 19 17-8 25-32-37 34-156 43zm261 5q100-6 141-47v10q-37 35-141 37z"
        fill="#fff5cd"
      />
      <path d="M153 280q108-1 191-24-25 16-62 24zm255 0 72-20v20z" />
    </svg>
  );
}

function Project({ row }: { row: Summary }) {
  const state = stateOf(row);
  const Icon = signals[state];
  return (
    <details className="dispatch-project" data-signal={state}>
      <summary>
        <span className="dispatch-mark">
          <Icon size={22} aria-hidden />
        </span>
        <span className="dispatch-story">
          <strong>{row.project}</strong>
          <span>{summary(row)}</span>
        </span>
        {row.complaints && row.complaintCategory ? (
          <span className="dispatch-category">{row.complaintCategory}</span>
        ) : null}
        <ChevronDownIcon size={18} aria-hidden />
      </summary>
      <Details row={row} />
    </details>
  );
}

export function CaptainStatus() {
  const data = useStatus();
  const report = useRef<HTMLDialogElement>(null);
  const title = useId();
  if (!data?.length) {
    return (
      <p className="dispatch-empty">
        {data === undefined
          ? "Checking captains…"
          : data === null
            ? "Captains offline"
            : "No captains connected"}
      </p>
    );
  }
  const projects = data.toSorted((a, b) => {
    const rank = { flagged: 0, stuck: 1, paused: 2, running: 3 };
    return rank[stateOf(a)] - rank[stateOf(b)];
  });
  const leading = projects[0];
  const state = leading ? stateOf(leading) : "running";
  const active = data.filter((row) => stateOf(row) !== "running").length;
  const complaints = data.reduce((n, row) => n + (row.complaints ?? 0), 0);
  const stuck = data.reduce((n, row) => n + (row.stuckWorkers ?? 0), 0);
  const health = data.filter((row) => row.health !== "running").length;
  return (
    <>
      <button
        type="button"
        className="dispatch-button"
        aria-haspopup="dialog"
        onClick={() => report.current?.showModal()}
      >
        <ShipWheelIcon size={19} aria-hidden />
        <span>Dispatch</span>
        <span className="dispatch-counts" aria-live="polite">
          {complaints > 0 && (
            <span
              role="img"
              data-signal="flagged"
              aria-label={count(complaints, "complaint")}
            >
              <MessageSquareWarningIcon size={15} aria-hidden />
              {complaints}
            </span>
          )}
          {stuck > 0 && (
            <span
              role="img"
              data-signal="stuck"
              aria-label={`${count(stuck, "worker")} stuck`}
            >
              <HourglassIcon size={14} aria-hidden />
              {stuck}
            </span>
          )}
          {health > 0 && (
            <span
              role="img"
              data-signal="paused"
              aria-label={`${count(health, "project")} to check`}
            >
              <CircleAlertIcon size={15} aria-hidden />
              {health}
            </span>
          )}
          {!active && (
            <span data-signal="running">
              <CheckIcon size={15} aria-hidden />
              Running
            </span>
          )}
        </span>
      </button>
      <dialog
        className="dispatch"
        ref={report}
        aria-labelledby={title}
        data-signal={state}
        closedby="any"
      >
        <header>
          <ShipWheelIcon size={21} aria-hidden />
          <h1 id={title}>Dispatch</h1>
          <button
            type="button"
            aria-label="Close Dispatch"
            onClick={() => report.current?.close()}
          >
            <XIcon size={20} aria-hidden />
          </button>
        </header>
        <div className="dispatch-view">
          <div className="dispatch-sky">
            <Beacon />
            <h2>
              {active ? (
                <>
                  {count(active, "project")}
                  <br />
                  {active === 1 ? "needs" : "need"} attention
                </>
              ) : (
                <>
                  All projects
                  <br />
                  running
                </>
              )}
            </h2>
          </div>
          {projects.map((row) => (
            <Project key={row.project} row={row} />
          ))}
        </div>
      </dialog>
    </>
  );
}
