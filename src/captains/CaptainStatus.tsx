import { useEffect, useState } from "react";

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
  scores: { role: string; category: string; rate: number | null }[];
};

// The desktop can disappear without changing any timers, deliveries or worker assignments.
export function CaptainStatus() {
  const [data, setData] = useState<Summary[] | null>(null);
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
  return (
    <details className="mx-3 my-1 text-xs">
      <summary className="cursor-pointer">
        Captains · {data === null ? "offline" : data.length}
      </summary>
      {data?.map((row) => (
        <section key={row.project} className="py-2">
          <strong>
            {row.project} · {row.health}
          </strong>
          <p>
            {row.workers} workers · {row.pending} pending · session{" "}
            {row.session}
          </p>
          <dl>
            {row.scores.map((s) => (
              <div
                key={s.role + s.category}
                className="flex justify-between gap-1"
              >
                <dt>
                  {s.role} · {s.category}
                </dt>
                <dd>
                  {s.rate === null ? "—" : Math.round(100 * s.rate) + "%"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </details>
  );
}
