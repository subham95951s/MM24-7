"use client";

import { useMemo, useState } from "react";
import { groups, symptoms } from "@/lib/triage";

const LABEL_TONE: Record<string, string> = {
  "most likely": "text-signal border-signal/40 bg-signal/10",
  common: "text-paper border-line-strong bg-ink-3",
  possible: "text-muted border-line bg-transparent",
};

export function Triage() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string>("all");
  const [open, setOpen] = useState<string | null>(symptoms[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return symptoms.filter((s) => {
      if (group !== "all" && s.group !== group) return false;
      if (!q) return true;
      const hay = [
        s.label,
        ...s.likelyCauses.flatMap((c) => [c.cause, c.confirm, c.fix]),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, group]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="hydration, webhook, LCP, logged out…"
            className="w-full border border-line bg-ink-2 px-4 py-3 text-[14px] placeholder:text-faint focus:border-transparent focus:outline-2 focus:outline-signal"
            aria-label="Search symptoms"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-muted hover:text-paper"
            >
              clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={group === "all"} onClick={() => setGroup("all")}>
            All
          </Chip>
          {groups.map((g) => (
            <Chip key={g.id} active={group === g.id} onClick={() => setGroup(g.id)}>
              {g.short}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] text-muted">
        {filtered.length} of {symptoms.length} symptom clusters ·{" "}
        {filtered.reduce((n, s) => n + s.likelyCauses.length, 0)} known causes
      </p>

      <div className="mt-5 divide-y divide-line border-y border-line">
        {filtered.map((s) => {
          // If a filter hides the open cluster, fall back to the first match so
          // a search never lands on a page with every row collapsed.
          const isOpen = (filtered.some((f) => f.id === open) ? open : filtered[0]?.id) === s.id;
          return (
            <div key={s.id}>
              <button
                onClick={() => setOpen(isOpen ? null : s.id)}
                className="flex w-full items-start justify-between gap-6 py-4 text-left"
                aria-expanded={isOpen}
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] text-faint">
                    {String(s.likelyCauses.length).padStart(2, "0")}
                  </span>
                  <span className="text-[14.5px] text-paper">{s.label}</span>
                </span>
                <span
                  className={`mt-0.5 shrink-0 font-mono text-[14px] text-muted transition-transform ${
                    isOpen ? "rotate-45" : ""
                  }`}
                >
                  +
                </span>
              </button>

              {isOpen && (
                <div className="space-y-px bg-line pb-5">
                  {s.likelyCauses.map((c) => (
                    <div key={c.cause} className="bg-ink px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] ${
                            LABEL_TONE[c.probability]
                          }`}
                        >
                          {c.probability}
                        </span>
                        <h3 className="text-[13.5px] text-paper">{c.cause}</h3>
                      </div>
                      <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        <div>
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-faint">
                            Confirm it
                          </dt>
                          <dd className="mt-1 text-[12.5px] leading-relaxed text-muted">
                            {c.confirm}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-faint">
                            Fix it
                          </dt>
                          <dd className="mt-1 text-[12.5px] leading-relaxed text-muted">
                            {c.fix}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <p className="py-10 text-center text-[13px] text-muted">
            No match. Describe it in the intake form and I'll tell you the cause
            free.
          </p>
        )}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`border px-2.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-colors ${
        active
          ? "border-signal bg-signal text-ink"
          : "border-line text-muted hover:border-line-strong hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}
