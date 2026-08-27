import { BaziResult, BRANCHES, ELEMENTS, ELEMENT_COLORS, STEMS, fmtGz } from "../lib/astro-core";

const elColor = (stemIdx: number) => ELEMENT_COLORS[[0, 0, 1, 1, 2, 2, 3, 3, 4, 4][stemIdx]];

function Pillar({ b, idx }: { b: BaziResult; idx: number }) {
  const p = b.pillars[idx];
  const isDay = idx === 2;
  return (
    <div
      className={`pillar-col relative flex flex-col items-center px-2 py-4 border ${
        isDay
          ? "border-gold-500/70 bg-gradient-to-b from-gold-500/[0.09] to-transparent shadow-[0_0_36px_-10px_rgba(216,180,106,0.45)]"
          : "border-line bg-night-900/50 hover:border-moon-700"
      }`}
    >
      {isDay && (
        <>
          <span className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-cinnabar-500" />
          <span className="absolute right-0 top-0 h-3 w-3 border-r-2 border-t-2 border-cinnabar-500" />
          <span className="absolute left-0 bottom-0 h-3 w-3 border-l-2 border-b-2 border-cinnabar-500" />
          <span className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-cinnabar-500" />
          <span className="absolute -top-2.5 seal px-1.5 py-0.5 text-[10px] leading-none rotate-[-4deg]">日主</span>
        </>
      )}
      <div className="text-[11px] tracking-[0.3em] text-moon-600">{p.label}</div>
      <div
        className={`mt-1.5 text-[11px] px-2 py-0.5 border tracking-widest ${
          p.stemGod === "日主"
            ? "text-gold-300 border-gold-500/60 bg-gold-500/10"
            : "text-moon-400 border-line"
        }`}
      >
        {p.stemGod}
      </div>
      <div className="font-serifc font-bold text-5xl leading-tight mt-2" style={{ color: elColor(p.stem) }}>
        {STEMS[p.stem]}
      </div>
      <div className="font-serifc font-bold text-5xl leading-tight mt-1" style={{ color: elColor(p.hiddenGods[0].g) }}>
        {BRANCHES[p.branch]}
      </div>
      <div className="mt-2.5 space-y-1">
        {p.hiddenGods.map((h, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs">
            <span className="font-serifc text-moon-200 w-4 text-center">{STEMS[h.g]}</span>
            <span className="text-[10px] text-moon-600 w-7">{h.god}</span>
            <span className="h-1 flex-1 min-w-6 bg-night-700 overflow-hidden">
              <span className="block h-full" style={{ width: `${h.w * 100}%`, background: elColor(h.g) }} />
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-[10px] text-moon-600 border-t border-line-soft pt-1.5 px-1 whitespace-nowrap">
        {p.nayin}
      </div>
      {b.kongwang.includes(p.branch) && (
        <span className="absolute -right-2 -top-2 text-[10px] bg-night-800 border border-line text-moon-500 px-1.5 py-0.5 rotate-3">
          空亡
        </span>
      )}
    </div>
  );
}

export default function BaziChart({ b }: { b: BaziResult }) {
  const maxW = Math.max(...Object.values(b.wuxingCount), 1);
  const xiEls = b.xi.map((e) => ELEMENTS[e]);
  return (
    <div className="space-y-6">
      {/* 四柱竖排：时 日 月 年 */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-2xl mx-auto">
        {[3, 2, 1, 0].map((idx) => (
          <Pillar key={idx} b={b} idx={idx} />
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 text-[11px] text-moon-600 tracking-wider">
        <span>月令 <b className="text-moon-200">{b.monthTerm}节</b> · {BRANCHES[b.pillars[1].branch]}月司令</span>
        <span className="h-3 w-px bg-line" />
        <span>空亡 <b className="text-moon-200">{b.kongwang.map((k) => BRANCHES[k]).join("、")}</b></span>
        <span className="h-3 w-px bg-line" />
        <span>大运 <b className="text-moon-200">{b.dayunDir === 1 ? "顺行" : "逆行"}</b> · {b.startAgeYears}岁{b.startAgeMonths}月起</span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* 五行盘点 */}
        <div className="border border-line bg-night-900/50 p-4">
          <div className="flex items-baseline justify-between mb-3">
            <span className="font-display text-gold-400">五行盘点</span>
            <span className="text-[10px] text-moon-600 tracking-widest">干支藏干加权</span>
          </div>
          <div className="space-y-2.5">
            {ELEMENTS.map((e, i) => {
              const v = b.wuxingCount[i] ?? 0;
              const isXi = xiEls.includes(e);
              const isJi = b.ji.includes(i);
              return (
                <div key={e} className="flex items-center gap-3">
                  <span
                    className="font-serifc text-lg w-7 text-center leading-none"
                    style={{ color: ELEMENT_COLORS[i], opacity: v > 0 ? 1 : 0.3 }}
                  >
                    {e}
                  </span>
                  <div className="flex-1 h-2.5 bg-night-700/80 overflow-hidden">
                    <div
                      className="h-full transition-all duration-700"
                      style={{
                        width: `${Math.max((v / maxW) * 100, v > 0 ? 5 : 0)}%`,
                        background: `linear-gradient(90deg, ${ELEMENT_COLORS[i]}66, ${ELEMENT_COLORS[i]})`,
                      }}
                    />
                  </div>
                  <span className="tnum text-xs text-moon-400 w-8 text-right">{v.toFixed(1)}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border w-12 text-center ${
                      isXi ? "text-jade-400 border-jade-500/50 bg-jade-500/10" : isJi ? "text-cinnabar-400 border-cinnabar-500/50 bg-cinnabar-500/10" : "text-moon-700 border-line-soft"
                    }`}
                  >
                    {isXi ? "喜用" : isJi ? "忌" : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 旺衰格局 */}
        <div className="border border-line bg-night-900/50 p-4 flex flex-col">
          <div className="flex items-baseline justify-between mb-3">
            <span className="font-display text-gold-400">旺衰 · 格局 · 喜用</span>
            <span className="text-[10px] text-moon-600 tracking-widest">Phase 2 推演</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="shrink-0 text-center">
              <div
                className={`font-display text-4xl leading-none ${
                  b.strength === "身强" ? "text-cinnabar-400" : b.strength === "身弱" ? "text-lapis-400" : "text-gold-400"
                }`}
              >
                {b.strength}
              </div>
              <div className="text-[10px] text-moon-600 mt-1">{b.deLing ? "得令" : "失令"} · 扶抑比 {b.ratio.toFixed(2)}</div>
            </div>
            <div className="flex-1">
              <div className="relative h-3 bg-night-700/80 border border-line-soft">
                <div
                  className="absolute inset-y-0 left-0 transition-all duration-700"
                  style={{
                    width: `${b.ratio * 100}%`,
                    background: "linear-gradient(90deg, #5c82c4, #d8b46a 55%, #d1503a)",
                    opacity: 0.85,
                  }}
                />
                <span className="absolute -top-1 -bottom-1 w-0.5 bg-moon-100" style={{ left: `${b.ratio * 100}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-moon-600 mt-1">
                <span>从弱</span><span>中和</span><span>从强</span>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="border border-line-soft bg-night-950/50 p-3">
              <div className="text-[10px] text-moon-600 tracking-[0.25em] mb-1">格局</div>
              <div className="font-display text-xl text-gold-300">{b.geju}</div>
            </div>
            <div className="border border-line-soft bg-night-950/50 p-3">
              <div className="text-[10px] text-moon-600 tracking-[0.25em] mb-1">喜用</div>
              <div className="font-display text-xl">
                {b.xi.map((e, i) => (
                  <span key={e} style={{ color: ELEMENT_COLORS[e] }}>
                    {ELEMENTS[e]}{i < b.xi.length - 1 ? " " : ""}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-moon-400 leading-relaxed font-serifc">{b.gejuNote}</p>
        </div>
      </div>

      {/* 神煞 */}
      <div className="border border-line bg-night-900/50 p-4">
        <div className="flex items-baseline justify-between mb-3">
          <span className="font-display text-gold-400">神煞速览</span>
          <span className="text-[10px] text-moon-600">以日干日支起</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {b.shensha.map((s) => (
            <div
              key={s.name}
              className={`chip-btn group relative border px-3 py-1.5 text-xs ${
                s.hits.length
                  ? "border-jade-500/50 bg-jade-500/[0.07] text-jade-400"
                  : "border-line text-moon-500"
              }`}
              title={`${s.name}在${s.branches.map((x) => BRANCHES[x]).join("、")}`}
            >
              {s.name} <span className="text-moon-600 tnum">→ {s.branches.map((x) => BRANCHES[x]).join("")}</span>
              {s.hits.length > 0 && <span className="ml-1.5 text-[10px] text-gold-400">见{s.hits.join("、")}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* 大运 */}
      <div className="border border-line bg-night-900/50 p-4">
        <div className="flex items-baseline justify-between mb-3">
          <span className="font-display text-gold-400">大运排布</span>
          <span className="text-[10px] text-moon-600 tracking-widest">
            {b.dayunDir === 1 ? "阳年顺推" : "阴年逆推"} · 十年一易
          </span>
        </div>
        <div className="flex overflow-x-auto pb-1">
          {b.dayun.slice(0, 8).map((d, i) => (
            <div
              key={i}
              className={`relative shrink-0 w-[86px] border-l first:border-l-0 px-2 py-3 text-center transition-colors ${
                d.isCurrent ? "bg-gold-500/[0.08]" : "hover:bg-night-800/60"
              } ${i % 2 ? "border-line-soft" : "border-line-soft"}`}
            >
              {d.isCurrent && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 seal text-[9px] px-1.5 py-0.5 leading-none rotate-[-3deg]">
                  现行
                </span>
              )}
              <div className="tnum text-[10px] text-moon-600">{d.startAge}-{d.startAge + 9}岁</div>
              <div className="font-serifc font-bold text-xl mt-1" style={{ color: elColor(d.stem) }}>
                {fmtGz(d.gz)}
              </div>
              <div className="text-[10px] text-moon-500 mt-1">{d.stemGod}·{d.branchGod}</div>
              <div className="tnum text-[9px] text-moon-700 mt-0.5">{d.startYear}</div>
              {d.isCurrent && <span className="block mx-auto mt-1.5 h-0.5 w-8 bg-gold-500" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
