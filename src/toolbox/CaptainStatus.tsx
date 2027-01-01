import { useEffect, useState } from "react";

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
    async function read() {
      try {
        const res = await fetch("http://127.0.0.1:47681/v1/status", {
          cache: "no-store",
          signal: abort.signal,
        });
        if (!res.ok) throw Error("offline");
        setData(await res.json());
      } catch {
        if (!abort.signal.aborted) setData(null);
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
