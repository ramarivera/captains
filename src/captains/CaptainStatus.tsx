import { useEffect, useState } from "react";
import {
  CheckIcon,
  MessageSquareWarningIcon,
  HourglassIcon,
  CircleAlertIcon,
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

const flags = {
  flagged: { Icon: MessageSquareWarningIcon, name: "Complaint" },
  stuck: { Icon: HourglassIcon, name: "Stuck" },
  paused: { Icon: CircleAlertIcon, name: "Check" },
  running: { Icon: CheckIcon, name: "Running" },
};

function Pennant({ state }: { state: State }) {
  const { Icon } = flags[state];
  return (
    <span className="pennant" aria-hidden="true">
      <svg aria-hidden="true" viewBox="0 0 56 40" fill="currentColor">
        <path
          d="M5 38V4"
          stroke="var(--sidebar-muted-foreground)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="5" cy="3" r="2" />
        <path d="M6 6Q16 1 32 6L34 33Q17 28 6 33Z" />
        <path d="M32 6L23 10V36L34 33Z" />
        <path d="M32 6L23 10V36L34 33Z" fill="#12172d" opacity=".38" />
        <path d="M23 10Q40 15 55 9L46 24L55 34Q38 40 23 36Z" />
        <path
          d="M23 10Q40 15 55 9L46 24L55 34Q38 40 23 36Z"
          fill="#12172d"
          opacity=".12"
        />
        <path d="M6 6Q16 1 32 6V33Q17 28 6 33Z" />
      </svg>
      <Icon strokeWidth={2.6} />
    </span>
  );
}

export function CaptainStatus() {
  const data = useStatus();
  const [picked, setPicked] = useState<string>();
  if (!data?.length) {
    return (
      <p className="pennant-empty">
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
  const selected = projects.find((row) => row.project === picked);
  const clear = projects.every((row) => stateOf(row) === "running");
  return (
    <div className="pennant-rack">
      <fieldset
        aria-label="Project signals"
        className="pennants"
        data-clear={clear}
      >
        {projects.map((row) => {
          const state = stateOf(row);
          const label =
            state === "stuck" && row.stuckMinutes
              ? `Stuck ${row.stuckMinutes}m`
              : flags[state].name;
          return (
            <button
              type="button"
              className="pennant-button"
              key={row.project}
              data-flag={state}
              aria-expanded={selected === row}
              aria-label={`${row.project}, ${summary(row)}`}
              title={`${row.project} · ${summary(row)}`}
              onClick={() =>
                setPicked(selected === row ? undefined : row.project)
              }
            >
              {clear ? (
                <CheckIcon size={14} aria-hidden />
              ) : (
                <Pennant state={state} />
              )}
              <strong>{row.project}</strong>
              {!clear && <span>{label}</span>}
            </button>
          );
        })}
      </fieldset>
      {selected && (
        <section
          key={selected.project}
          aria-live="polite"
          className="pennant-detail"
          data-flag={stateOf(selected)}
        >
          <strong>{selected.project}</strong>
          <p>{summary(selected)}</p>
          {selected.complaints && selected.complaintCategory ? (
            <p>{selected.complaintCategory}</p>
          ) : null}
          <Details row={selected} />
        </section>
      )}
    </div>
  );
}
