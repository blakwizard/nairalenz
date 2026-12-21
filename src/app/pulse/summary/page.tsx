"use client";

import { useEffect, useMemo } from "react";
import { naira } from "@/components/flow";
import { LogoMark } from "@/components/ui";
import { buildPulse, catColor, UNCLEAR } from "@/lib/pulse";
import { useSession } from "@/lib/session";

/** One-page summary, opened by Export → Download PDF. Uses the browser's "Save as PDF". */
export default function Summary() {
  const s = useSession();
  const q = typeof window === "undefined" ? null : new URLSearchParams(window.location.search);
  const stmt = q?.get("s") === "2" ? 2 : 1;
  const p = useMemo(() => buildPulse(s, "all", stmt), [s, stmt]);
  const hide = !q || q.get("hide") !== "0";

  useEffect(() => {
    const t = setTimeout(() => window.print(), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="mx-auto w-full max-w-[760px] bg-white p-10 text-[#0a0a0a] print:p-0">
      <div className="flex items-center gap-2.5">
        <LogoMark size={24} />
        <span className="t-small font-medium">NairaLenz</span>
        <span className="t-caption ml-auto text-[#737373]">Made from your answers. The statement itself was deleted after reading.</span>
      </div>
      <h1 className="t-title mt-6">Money Pulse · {stmt === 1 ? "Sep–Nov 2026" : "Dec 2026 – Jan 2027"}</h1>
      <p className="t-small text-[#737373]">GTBank {hide ? "····4417" : "0123454417"} · Tobiloba Grace Adeleke</p>

      <div className="mt-6 grid grid-cols-4 rounded-xl border border-[#e5e5e5]">
        {[
          ["Money in", p.moneyIn],
          ["Money out", p.moneyOut],
          ["Left over", p.unclear ? null : p.leftOver],
          ["Small charges", p.charges.total],
        ].map(([l, v], i) => (
          <div key={l as string} className={`p-4 ${i ? "border-l border-[#e5e5e5]" : ""}`}>
            <p className="t-caption text-[#737373]">{l}</p>
            <p className="t-heading tnum">{v === null ? "—" : naira(v as number)}</p>
          </div>
        ))}
      </div>
      {p.unclear > 0 && <p className="t-caption mt-2 text-[#b45309]">{naira(p.unclear)} is still unclear and shown as Unclear.</p>}

      <h2 className="t-small mt-7 font-medium">Where it went</h2>
      <ul className="mt-3 space-y-1.5">
        {p.categories.map((c) => (
          <li key={c.name} className="t-caption grid grid-cols-[160px_1fr_90px_40px] items-center gap-3">
            <span>{c.name}</span>
            <span className="h-1.5 rounded-full" style={{ width: `${Math.max(2, (c.value / p.categories[0].value) * 100)}%`, background: c.name === UNCLEAR ? "#f59e0b" : (catColor[c.name] ?? "#d4d4d4") }} />
            <span className="text-right tnum">{naira(c.value)}</span>
            <span className="text-right text-[#737373] tnum">{Math.round(c.share * 100)}%</span>
          </li>
        ))}
      </ul>

      <div className="mt-7 grid grid-cols-2 gap-8">
        <div>
          <h2 className="t-small font-medium">People you send money to</h2>
          <ul className="t-caption mt-2 space-y-1.5">
            {p.people.map((x) => (
              <li key={x.id} className="flex justify-between">
                <span>
                  {x.name} · <span className="text-[#737373]">{x.label ?? "Not labelled"}</span>
                </span>
                <span className="tnum">{naira(x.total)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="t-small font-medium">Small charges</h2>
          <ul className="t-caption mt-2 space-y-1.5">
            {p.charges.groups.map((g) => (
              <li key={g.key} className="flex justify-between">
                <span>{g.label}</span>
                <span className="tnum">{naira(g.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="t-caption mt-8 text-[#a3a3a3]">Demo built on sample data. Tobi is not a real person.</p>
    </main>
  );
}
