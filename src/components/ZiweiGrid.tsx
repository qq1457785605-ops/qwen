import { useMemo, useState } from "react";
import { BRANCHES, BaziResult } from "../lib/astro-core";
import { GRID_POS, branchIdx, STAR_LORE } from "../lib/ziwei";

const MUT_COLOR: Record<string, string> = {
  禄: "#e8704f",
  权: "#d8b46a",
  科: "#8aa7e0",
  忌: "#6faa8f",
};

export default function ZiweiGrid({ chart, b }: { chart: any; b: BaziResult }) {
  const [selected, setSelected] = useState<string | null>("命宫");
  const palaces: any[] = chart?.palaces ?? [];

  const cells = useMemo(() => {
    const grid: (any | null)[][] = Array.from({ length: 4 }, () => Array(4).fill(null));
    palaces.forEach((p) => {
      const bi = branchIdx(p.earthlyBranch);
      if (bi >= 0) {
        const [r, c] = GRID_POS[bi];
        grid[r][c] = p;
      }
    });
    return grid;
  }, [palaces]);

  const sel = palaces.find((p) => p.name === selected) ?? null;
  const selMajors = sel ? (sel.majorStars ?? []).filter((s: any) => s.type === "major" && s.scope === "origin") : [];
  const selMinor = sel ? (sel.minorStars ?? []).filter((s: any) => s.scope === "origin") : [];
  const selAdj = sel ? (sel.adjectiveStars ?? []).filter((s: any) => s.scope === "origin") : [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-[5px]">
        {cells.map((row, r) =>
          row.map((p, c) => {
            // 中宫信息区
            if (r >= 1 && r <= 2 && c >= 1 && c <= 2) {
              if (r === 1 && c === 1) {
                return (
                  <div key="center" className="row-span-2 col-span-2 border border-gold-500/40 bg-night-950/70 p-4 flex flex-col items-center justify-center text-center gap-1">
                    <div className="font-display text-2xl sm:text-3xl text-gold-300 leading-tight">{b.subject.name}</div>
                    <div className="text-[10px] tracking-[0.3em] text-moon-600">
                      {b.subject.gender === "male" ? "乾造" : "坤造"} · {chart?.zodiac ?? ""} {chart?.constellation ?? ""}
                    </div>
                    <div className="gold-rule w-16 my-1.5" />
                    <div className="text-[11px] text-moon-400 space-y-0.5">
                      <div>五行局 <b className="text-gold-400">{chart?.fiveElementsClass ?? "—"}</b></div>
                      <div>命宫 <b className="text-cinnabar-400">{chart?.soul ?? "—"}</b> · 身宫 <b className="text-lapis-400">{chart?.body ?? "—"}</b></div>
                      <div className="tnum text-moon-600">真太阳时 {b.tstText}</div>
                    </div>
                    <div className="seal-ghost seal px-2 py-1 text-[10px] tracking-[0.3em] rotate-[-4deg] mt-2">
                      紫微专卷
                    </div>
                  </div>
                );
              }
              return null;
            }
            if (!p) return <div key={`e-${r}-${c}`} className="border border-line-soft bg-night-900/40 min-h-[104px]" />;
            const majors = (p.majorStars ?? []).filter((s: any) => s.type === "major" && s.scope === "origin");
            const minors = (p.minorStars ?? []).filter((s: any) => s.scope === "origin").slice(0, 4);
            const isSoul = p.name === (chart?.soul ?? "命宫");
            const isBody = !!p.isBodyPalace;
            const isSel = selected === p.name;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => setSelected(p.name)}
                className={`zcell text-left border p-1.5 min-h-[104px] flex flex-col bg-night-900/55 ${
                  isSel ? "border-gold-500/80 shadow-[0_0_26px_-8px_rgba(216,180,106,0.5)]" : "border-line hover:border-moon-700"
                } ${isSoul ? "bg-gold-500/[0.06]" : ""}`}
              >
                <div className="flex items-center justify-between text-[10px] leading-none">
                  <span className={`tracking-wider ${isSoul ? "text-gold-300 font-bold" : "text-moon-500"}`}>
                    {p.name.replace("宫", "")}
                    {isBody && <span className="text-cinnabar-400">·身</span>}
                  </span>
                  <span className="text-moon-700 tnum">{p.heavenlyStem}{p.earthlyBranch}</span>
                </div>
                <div className="mt-1 space-y-[3px] flex-1">
                  {majors.length === 0 && <div className="text-[10px] text-moon-700 mt-2">空宫</div>}
                  {majors.map((s: any) => (
                    <div key={s.name} className="flex items-center gap-1 text-[11px] leading-tight">
                      <span className="font-serifc text-gold-300 font-bold">{s.name}</span>
                      {s.brightness && <span className="text-[9px] text-moon-600">{s.brightness}</span>}
                      {s.mutagen && (
                        <span
                          className="text-[9px] leading-none px-1 py-[1.5px] border"
                          style={{ color: MUT_COLOR[s.mutagen], borderColor: MUT_COLOR[s.mutagen] + "88", background: MUT_COLOR[s.mutagen] + "1a" }}
                        >
                          化{s.mutagen}
                        </span>
                      )}
                    </div>
                  ))}
                  {minors.length > 0 && (
                    <div className="flex flex-wrap gap-x-1.5 text-[9px] leading-tight text-moon-600 pt-0.5">
                      {minors.map((s: any) => (
                        <span key={s.name} className={s.type === "tough" ? "text-cinnabar-400/80" : "text-jade-500/80"}>
                          {s.name}{s.mutagen ? `化${s.mutagen}` : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* 宫位详情 */}
      {sel && (
        <div className="border border-line bg-night-900/60 p-4 rise-in" key={sel.name}>
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="font-display text-lg text-gold-300">{sel.name}</span>
            <span className="text-[11px] text-moon-600 tnum">{sel.heavenlyStem}{sel.earthlyBranch}</span>
            {sel.isBodyPalace && <span className="text-[10px] text-cinnabar-400 border border-cinnabar-500/50 px-1.5 py-0.5">身宫同宫</span>}
            <span className="ml-auto text-[10px] text-moon-700">
              主星 {selMajors.length ? selMajors.map((s: any) => s.name).join("·") : "空宫（借对宫）"}
            </span>
          </div>
          {selMajors.length > 0 && (
            <div className="space-y-2 mb-3">
              {selMajors.map((s: any) => {
                const lore = STAR_LORE[s.name];
                return (
                  <div key={s.name} className="border-l-2 pl-3 py-0.5" style={{ borderColor: MUT_COLOR[s.mutagen] ?? "#d8b46a66" }}>
                    <div className="text-sm">
                      <b className="font-serifc text-gold-300">{s.name}</b>
                      {s.brightness && <span className="text-[10px] text-moon-500 ml-1.5 border border-line px-1 py-px">{s.brightness}</span>}
                      {s.mutagen && <span className="text-[10px] ml-1.5" style={{ color: MUT_COLOR[s.mutagen] }}>化{s.mutagen}</span>}
                      {lore && <span className="text-[10px] text-moon-600 ml-1.5">{lore.element}性 · {lore.temper}</span>}
                    </div>
                    {lore && <p className="text-xs text-moon-400 leading-relaxed mt-1 font-serifc">{lore.text}</p>}
                  </div>
                );
              })}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-moon-600 mr-1.5">吉曜：</span>
              <span className="text-jade-400">
                {selMinor.filter((s: any) => s.type === "soft").map((s: any) => s.name).join("、") || "—"}
              </span>
            </div>
            <div>
              <span className="text-moon-600 mr-1.5">煞曜：</span>
              <span className="text-cinnabar-400">
                {selMinor.filter((s: any) => s.type === "tough").map((s: any) => s.name).join("、") || "—"}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-moon-600 mr-1.5">杂曜：</span>
              <span className="text-moon-400">{selAdj.map((s: any) => s.name).join("、") || "—"}</span>
            </div>
          </div>
        </div>
      )}
      <p className="text-[10px] text-moon-700 text-right">
        十二宫安星：iztro 引擎 · 点击宫位查看星曜明细（{BRANCHES.length} 宫按地盘固定）
      </p>
    </div>
  );
}
