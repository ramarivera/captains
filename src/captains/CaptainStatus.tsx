import { useEffect, useState } from "react";
import {
  CheckIcon,
  ChevronRightIcon,
  FlagIcon,
  PauseIcon,
  TriangleAlertIcon,
} from "lucide-react";
import {
  Popover,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "../ui/popover";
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

const marks = {
  flagged: FlagIcon,
  stuck: PauseIcon,
  paused: TriangleAlertIcon,
  running: CheckIcon,
};

// A cap, a face and two frames of steam. Leave it still between status changes.
function Hothead({ state }: { state: State }) {
  const hot = state === "flagged";
  const calm = state === "running";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 30"
      shapeRendering="crispEdges"
      className="hothead"
    >
      <path
        fill="currentColor"
        d="M6 13h20v3h3v7h-3v3h-4v2H10v-2H6v-3H3v-7h3z"
      />
      <path fill="#281d30" d="M6 12h20v3H6zM9 10h14v2H9z" />
      <path fill="#fff5df" d="M4 5h4V3h5V1h6v2h5v2h4v4h-3v2H7V9H4z" />
      <path fill="#434063" d="M7 9h18v2H7zM10 11h12v2H10z" />
      <path fill="#ffb331" d="M15 4h2v2h2v2h-2v2h-2V8h-2V6h2z" />
      <g fill="#281629">
        {hot ? (
          <path d="M7 16h4v2h3v5h-4v-3H7zM25 16h-4v2h-3v5h4v-3h3zM14 24h4v2h-4z" />
        ) : (
          <>
            <path d="M10 17h3v5h-3zM19 17h3v5h-3z" />
            <path
              d={calm ? "M13 22h2v1h2v-1h2v2h-2v1h-2v-1h-2z" : "M15 23h2v3h-2z"}
            />
          </>
        )}
      </g>
      {hot ? (
        <path
          className="hothead-steam"
          fill="currentColor"
          d="M1 4h2v4H1zM0 10h4v2H0zM29 4h2v4h-2zM28 10h4v2h-4z"
        />
      ) : null}
    </svg>
  );
}

export function CaptainStatus() {
  const data = useStatus();
  if (!data?.length) {
    return (
      <p className="hothead-empty">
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
  const state = projects[0] ? stateOf(projects[0]) : "running";
  const complaints = data.reduce((n, row) => n + (row.complaints ?? 0), 0);
  const stuck = data.reduce((n, row) => n + (row.stuckWorkers ?? 0), 0);
  const paused = data.filter((row) => row.health !== "running").length;
  const reports = [
    complaints && count(complaints, "complaint"),
    stuck && `${count(stuck, "worker")} stuck`,
    paused && `${count(paused, "project")} to check`,
  ].filter(Boolean);
  return (
    <Popover>
      <PopoverTrigger className="hothead-trigger" data-state-of-crew={state}>
        <Hothead key={state} state={state} />
        <span aria-live="polite">
          <strong>{reports[0] || "All running"}</strong>
          <span>
            {reports[1] || count(data.length, "project")}
            {reports[2] ? ` · ${reports[2]}` : ""}
          </span>
        </span>
        <ChevronRightIcon size={16} aria-hidden />
      </PopoverTrigger>
      <PopoverPopup
        side="right"
        align="start"
        sideOffset={14}
        width="md"
        padding="none"
      >
        <div className="hothead-detail">
          <PopoverTitle>Captains</PopoverTitle>
          {projects.map((row) => {
            const status = stateOf(row);
            const Icon = marks[status];
            return (
              <section key={row.project} data-state-of-crew={status}>
                <Icon size={17} aria-hidden strokeWidth={2.5} />
                <div>
                  <strong>{row.project}</strong>
                  <p>{summary(row)}</p>
                  {row.complaints && row.complaintCategory ? (
                    <p>{row.complaintCategory}</p>
                  ) : null}
                  <Details row={row} />
                </div>
              </section>
            );
          })}
        </div>
      </PopoverPopup>
    </Popover>
  );
}
