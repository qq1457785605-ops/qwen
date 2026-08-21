import { useEffect, useState } from "react";
import { BaziResult } from "../lib/astro-core";
import { buildFortune } from "../lib/report";

export default function DailyFortune({ b }: { b: BaziResult }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const f = buildFortune(b);
  const bj = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).format(now);
  const bjDate = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai", month: "long", day: "numeric", weekday: "short",
  }).format(now);

  const C = 2 * Math.PI * 26;

  return (
    <div className="panel relative overflow-hidden">
      <div className="panel-hd flex items-center justify-between px-5 py-3">
        <div>
          <div className="font-display text-lg text-gold-400 leading-tight">每日运势</div>
          <div className="text-[10px] text-moon-600 tracking-widest mt-0.5">DAILY ENGINE · cron 口径</div>
        </div>
        <div className="text-right">
          <div className="tnum text-lg text-moon-200 leading-none">{bj}</div>
          <div className="text-[10px] text-moon-600 mt-1">北京时 · {bjDate}</div>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-5">
          <div className="relative h-[72px] w-[72px] shrink-0">
            <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
              <circle cx="32" cy="32" r="26" fill="none" stroke="#1e2f4e" strokeWidth="5" />
              <circle
                cx="32" cy="32" r="26" fill="none"
                stroke={f.score >= 75 ? "#6faa8f" : f.score >= 55 ? "#d8b46a" : "#d1503a"}
                strokeWidth="5" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - f.score / 100)}
                style={{ transition: "stroke-dashoffset 1s ease" }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <span className="tnum text-xl font-bold text-moon-100">{f.score}</span>
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="font-serifc font-bold text-2xl text-gold-300">{f.dayText}</span>
              <span className="text-[11px] text-moon-600">{f.monthTerm}月 · 建除「{f.jianchu}」</span>
            </div>
            <div className="mt-1 text-sm tracking-[0.2em]" aria-label={`${f.stars}星`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className={i <= f.stars ? "text-gold-400" : "text-night-600"}>★</span>
              ))}
            </div>
            <div className="mt-1.5 text-[11px] text-moon-600">
              流月 <b className="text-moon-300 tnum">{f.monthText}</b> · 幸运五行{" "}
              <b style={{ color: f.luckyEl === "木" ? "#58a06c" : f.luckyEl === "火" ? "#d1503a" : f.luckyEl === "土" ? "#c99a4b" : f.luckyEl === "金" ? "#e3dcc8" : "#5c82c4" }}>{f.luckyEl}</b>
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <div className="flex-1 border border-jade-500/40 bg-jade-500/[0.06] p-2.5">
            <div className="text-[10px] text-jade-400 tracking-[0.3em] mb-1">宜</div>
            <div className="text-xs text-moon-200">{f.yi.join(" · ")}</div>
          </div>
          <div className="flex-1 border border-cinnabar-500/40 bg-cinnabar-500/[0.06] p-2.5">
            <div className="text-[10px] text-cinnabar-400 tracking-[0.3em] mb-1">忌</div>
            <div className="text-xs text-moon-200">{f.ji.join(" · ")}</div>
          </div>
        </div>

        <ul className="mt-3.5 space-y-2">
          {f.lines.map((l, i) => (
            <li key={i} className="flex gap-2 text-xs text-moon-400 leading-relaxed">
              <span className="text-gold-500 shrink-0">◆</span>
              <span className="font-serifc">{l}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
