import { useMemo, useState } from "react";
import { BaziResult, BRANCHES, ELEMENTS, STEMS, fmtGz, liunianOf } from "../lib/astro-core";
import { SIHUA } from "../lib/ziwei";
import {
  buildCross, forecastYears, liunianLine, palaceMajors,
  FACT_CATS, FACT_STATES, FactItem, FactState,
} from "../lib/report";
import BaziChart from "./BaziChart";
import ZiweiGrid from "./ZiweiGrid";

/* ---------- 卷首 ---------- */
function VolHead({ no, title, en, note }: { no: string; title: string; en: string; note: string }) {
  return (
    <div className="flex items-end gap-4 mb-5">
      <div className="seal h-12 w-12 grid place-items-center font-display text-2xl leading-none rotate-[-4deg] shrink-0">
        {no}
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-2xl sm:text-3xl text-moon-100">{title}</h2>
          <span className="text-[10px] tracking-[0.3em] text-moon-600">{en}</span>
        </div>
        <div className="gold-rule mt-2" />
      </div>
      <span className="hidden sm:block text-[10px] text-moon-600 border border-line px-2 py-1 whitespace-nowrap">{note}</span>
    </div>
  );
}

function Prose({ children }: { children: React.ReactNode }) {
  return <p className="font-serifc text-sm leading-7 text-moon-400">{children}</p>;
}

const XI_TEXT: Record<number, string> = {
  0: "木主生发：宜向东发展，从事文教、策划、设计之属，春令得气",
  1: "火主文明：宜向南发展，从事传播、能源、礼仪之属，夏令得气",
  2: "土主载物：宜居中守成，从事地产、农务、中介之属，四季月得气",
  3: "金主肃革：宜向西发展，从事金融、法务、技术之属，秋令得气",
  4: "水主智流：宜向北发展，从事贸易、物流、研究之属，冬令得气",
};

/* ---------- 卷一 ---------- */
export function Vol01({ b }: { b: BaziResult }) {
  return (
    <section id="vol-01" className="scroll-mt-28">
      <VolHead no="壹" title="卷一 · 子平八字" en="VOLUME I · ZIPING BAZI" note="Phase1-2 · 排盘+推演" />
      <BaziChart b={b} />
      <div className="mt-5 grid lg:grid-cols-2 gap-4">
        <div className="border border-line bg-night-900/50 p-5">
          <div className="font-display text-gold-400 mb-2.5">旺衰总论</div>
          <Prose>
            日主<b className="text-gold-300"> {STEMS[b.pillars[2].stem]}{ELEMENTS[[0,0,1,1,2,2,3,3,4,4][b.pillars[2].stem]]} </b>
            生于{b.monthTerm}节后{BRANCHES[b.pillars[1].branch]}月，{b.deLing ? "得时令之助" : "未得时令"}。
            综计干支藏干，扶我之力 {b.support.toFixed(1)}、克泄耗之力 {b.oppose.toFixed(1)}，
            扶抑之比 <b className="text-moon-200 tnum">{b.ratio.toFixed(2)}</b>，判为
            <b className={b.strength === "身强" ? "text-cinnabar-400" : b.strength === "身弱" ? "text-lapis-400" : "text-gold-400"}>「{b.strength}」</b>。
            {b.strength === "身强"
              ? "身强能任财官，一生机会多凭主动争取而得，行运喜财官食伤以成其用；再逢印比，恐有过刚易折之虞。"
              : b.strength === "身弱"
                ? "身弱宜印比相扶，一生贵人多在长辈、师友与平台，行运喜生扶之地；财官太旺之岁运须量力而行。"
                : "中和之造，可塑性最强，行运偏扶偏抑皆可借力，唯忌岁运并临之极端冲击。"}
          </Prose>
        </div>
        <div className="border border-line bg-night-900/50 p-5">
          <div className="font-display text-gold-400 mb-2.5">喜用方针</div>
          <Prose>
            取喜用<b className="text-gold-300"> {b.xi.map((e) => ELEMENTS[e]).join("、")} </b>，
            忌<b className="text-cinnabar-400"> {b.ji.map((e) => ELEMENTS[e]).join("、")} </b>。
            {b.xi.map((e) => XI_TEXT[e]).join("；")}。
            凡大运流年干支带喜用之气者，主该阶段阻力减小、贵人与机会同增；带忌神之气者，宜守成蓄力、以学养代冒进。
            此为本鉴「由因推果」一切前瞻推导之总纲。
          </Prose>
        </div>
      </div>
    </section>
  );
}

/* ---------- 卷二 ---------- */
export function Vol02({ b, chart }: { b: BaziResult; chart: any }) {
  const yearStem = STEMS[b.yearGz % 10];
  const sh = SIHUA[yearStem];
  const lifeMajors = palaceMajors(chart, "命宫");
  return (
    <section id="vol-02" className="scroll-mt-28">
      <VolHead no="贰" title="卷二 · 紫微专卷" en="VOLUME II · ZIWEI DOUSHU" note="iztro 安星 · 三合四化" />
      {sh && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-moon-600 tracking-widest mr-1">生年{yearStem}干四化</span>
          {sh.map((s, i) => (
            <span
              key={i}
              className="border px-2.5 py-1"
              style={{
                color: ["#e8704f", "#d8b46a", "#8aa7e0", "#6faa8f"][i],
                borderColor: ["#e8704f", "#d8b46a", "#8aa7e0", "#6faa8f"][i] + "77",
                background: ["#e8704f", "#d8b46a", "#8aa7e0", "#6faa8f"][i] + "14",
              }}
            >
              {s} 化{["禄", "权", "科", "忌"][i]}
            </span>
          ))}
        </div>
      )}
      <ZiweiGrid chart={chart} b={b} />
      {lifeMajors.length > 0 && (
        <div className="mt-4 border border-line bg-night-900/50 p-5">
          <div className="font-display text-gold-400 mb-2.5">命宫主星断语</div>
          <Prose>
            命宫{lifeMajors.map((s: any) => s.name).join("、")}坐守
            {lifeMajors[0].brightness ? `（${lifeMajors[0].brightness}）` : ""}
            {lifeMajors.some((s: any) => s.mutagen) && `，${lifeMajors.filter((s: any) => s.mutagen).map((s: any) => `${s.name}化${s.mutagen}`).join("、")}`}
            。{lifeMajors.map((s: any) => (s.mutagen === "忌" ? `「${s.name}」带化忌入命，一生功课即在${s.name === "巨门" ? "口舌是非的化解" : s.name === "贪狼" ? "欲望与专注的平衡" : "执念与放下的取舍"}，历之则成器。` : "")).join("")}
            身宫落「{chart?.body ?? "—"}」，主中年以后重心所在；命身为体用之合，宜对照该宫星曜逐年检视。
          </Prose>
        </div>
      )}
    </section>
  );
}

/* ---------- 卷三 ---------- */
export function Vol03({ b, chart }: { b: BaziResult; chart: any }) {
  const items = useMemo(() => buildCross(b, chart), [b, chart]);
  const badge = (v: string) =>
    v === "双盘互证" ? "text-jade-400 border-jade-500/60 bg-jade-500/10"
      : v === "部分互证" ? "text-gold-400 border-gold-500/60 bg-gold-500/10"
        : "text-cinnabar-400 border-cinnabar-500/60 bg-cinnabar-500/10";
  const n = items.length;
  const hu = items.filter((i) => i.verdict === "双盘互证").length;
  return (
    <section id="vol-03" className="scroll-mt-28">
      <VolHead no="叁" title="卷三 · 四体系合参" en="VOLUME III · CROSS VERIFICATION" note="子平×紫微×旺衰×宫星" />
      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-moon-500">
        <span>合参 {n} 项</span>
        <span className="h-3 w-px bg-line" />
        <span className="text-jade-400">双盘互证 {hu}</span>
        <span className="text-gold-400">部分互证 {items.filter((i) => i.verdict === "部分互证").length}</span>
        <span className="text-cinnabar-400">两说并存 {n - hu - items.filter((i) => i.verdict === "部分互证").length}</span>
        <div className="flex-1 max-w-48 h-1.5 bg-night-700 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-jade-500 to-gold-500 transition-all duration-700" style={{ width: `${(hu / Math.max(n, 1)) * 100}%` }} />
        </div>
      </div>
      <div className="space-y-3">
        {items.map((c, i) => (
          <div key={i} className="border border-line bg-night-900/50 hover:border-moon-700 transition-colors">
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-line-soft">
              <span className="tnum text-[10px] text-moon-700">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-moon-100">{c.title}</span>
              <span className={`ml-auto text-[10px] border px-2 py-0.5 tracking-widest ${badge(c.verdict)}`}>{c.verdict}</span>
            </div>
            <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-line-soft text-xs">
              <div className="px-4 py-2.5">
                <span className="text-moon-600 mr-2">子平</span>
                <span className="text-moon-300">{c.ziping}</span>
              </div>
              <div className="px-4 py-2.5">
                <span className="text-moon-600 mr-2">紫微</span>
                <span className="text-moon-300">{c.ziwei}</span>
              </div>
            </div>
            <div className="px-4 py-2.5 border-t border-line-soft">
              <Prose>{c.text}</Prose>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 卷四 ---------- */
export function Vol04({ b }: { b: BaziResult }) {
  const nowYear = new Date(Date.now() + 8 * 3600000).getUTCFullYear();
  const years = useMemo(() => forecastYears(b, nowYear, 16), [b, nowYear]);
  const groups = useMemo(() => {
    const g: { dayun: string; years: typeof years }[] = [];
    years.forEach((y) => {
      const label = y.dayunGz !== null ? fmtGz(y.dayunGz) : "—";
      const last = g[g.length - 1];
      if (last && last.dayun === label) last.years.push(y);
      else g.push({ dayun: label, years: [y] });
    });
    return g;
  }, [years]);
  return (
    <section id="vol-04" className="scroll-mt-28">
      <VolHead no="肆" title="卷四 · 由因推果前瞻推导" en="VOLUME IV · PROSPECTIVE DERIVATION" note={`${nowYear}—${nowYear + 15} · 预注册口径`} />
      <div className="border border-cinnabar-500/40 bg-cinnabar-500/[0.05] px-4 py-3 mb-5 text-xs text-moon-400 flex gap-2.5">
        <span className="seal-ghost seal shrink-0 h-7 w-7 grid place-items-center text-sm rotate-[-6deg]">约</span>
        <span className="font-serifc leading-relaxed">
          本卷恪守 PhaseA 预注册协议：以下全部推演<b className="text-moon-200">仅由盘面结构向前推导</b>，不参考任何已知经历；
          待卷五以事实核对后，方作裁决。凡「冲、合、并临」之年，为应期敏感点。
        </span>
      </div>
      <div className="space-y-5">
        {groups.map((gp) => (
          <div key={gp.dayun} className="border border-line bg-night-900/50">
            <div className="px-4 py-2.5 border-b border-line-soft flex items-baseline gap-3">
              <span className="font-serifc font-bold text-lg text-gold-300 tnum">大运 {gp.dayun}</span>
              <span className="text-[11px] text-moon-600 tnum">{gp.years[0].year}—{gp.years[gp.years.length - 1].year}</span>
            </div>
            <div className="divide-y divide-line-soft">
              {gp.years.map((y) => {
                const isNow = y.year === nowYear;
                return (
                  <div key={y.year} className={`px-4 py-3 grid gap-2 sm:grid-cols-[110px_150px_1fr] sm:items-baseline hover:bg-night-800/40 transition-colors ${isNow ? "bg-gold-500/[0.06]" : ""}`}>
                    <div className="flex items-baseline gap-2">
                      <span className="tnum font-bold text-moon-100">{y.year}</span>
                      {isNow && <span className="seal text-[9px] px-1.5 py-0.5 leading-none rotate-[-4deg]">今</span>}
                    </div>
                    <div className="text-sm">
                      <span className="font-serifc font-bold text-gold-300 tnum">{fmtGz(y.gz)}</span>
                      <span className="text-[11px] text-moon-500 ml-2">{y.stemGod}·{y.branchMainGod}</span>
                    </div>
                    <div className="text-xs text-moon-400 leading-relaxed">
                      {y.tags.length > 0 && (
                        <span className="mr-2">
                          {y.tags.map((t) => (
                            <span key={t} className={`inline-block text-[10px] border px-1.5 py-px mr-1 ${t.includes("冲") ? "text-cinnabar-400 border-cinnabar-500/50" : "text-jade-400 border-jade-500/50"}`}>{t}</span>
                          ))}
                        </span>
                      )}
                      <span className="font-serifc">{liunianLine(y)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 卷五 ---------- */
export function Vol05({ b, facts, onFacts }: { b: BaziResult; facts: FactItem[]; onFacts: (f: FactItem[]) => void }) {
  const [year, setYear] = useState(2016);
  const [cat, setCat] = useState(FACT_CATS[0]);
  const [text, setText] = useState("");

  const add = () => {
    if (!text.trim() || year < 1900 || year > 2030) return;
    const item: FactItem = { id: `${Date.now()}`, year, cat, text: text.trim(), state: "unverified" };
    onFacts([...facts, item].sort((a, c) => a.year - c.year));
    setText("");
  };
  const setState = (id: string, s: FactState) => onFacts(facts.map((f) => (f.id === id ? { ...f, state: s } : f)));
  const remove = (id: string) => onFacts(facts.filter((f) => f.id !== id));

  const n = facts.length;
  const cnt = (s: FactState) => facts.filter((f) => f.state === s).length;
  const rate = n ? ((cnt("match") + cnt("partial") * 0.5) / n) * 100 : 0;

  return (
    <section id="vol-05" className="scroll-mt-28">
      <VolHead no="伍" title="卷五 · 事实 × 推断核对表" en="VOLUME V · FACT-CLAIM AUDIT" note="半自动 · 四态裁决" />
      <div className="grid lg:grid-cols-[300px_1fr] gap-4">
        {/* 录入 */}
        <div className="border border-line bg-night-900/50 p-4 h-fit">
          <div className="font-display text-gold-400 mb-3">录入经历</div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number" min={1900} max={2030} value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="bg-night-950/70 border border-line px-2.5 py-2 text-sm tnum outline-none focus:border-gold-500/70"
                placeholder="年份"
              />
              <select value={cat} onChange={(e) => setCat(e.target.value)}
                className="bg-night-950/70 border border-line px-2.5 py-2 text-sm outline-none focus:border-gold-500/70">
                {FACT_CATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <textarea
              value={text} rows={3} maxLength={80}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); add(); } }}
              className="w-full bg-night-950/70 border border-line px-2.5 py-2 text-sm outline-none focus:border-gold-500/70 resize-none"
              placeholder="如：2016 年考入外地大学"
            />
            <button onClick={add}
              className="chip-btn w-full border border-gold-500/60 bg-gold-500/10 text-gold-300 py-2 text-sm tracking-[0.3em] disabled:opacity-40"
              disabled={!text.trim()}>
              载入对照
            </button>
            <p className="text-[10px] text-moon-700 leading-relaxed">
              系统自动排出该年流年干支、十神与冲合应期，供与卷四推断比对；裁决四态：符合 / 部分符合 / 不符 / 待考。
            </p>
          </div>
          {n > 0 && (
            <div className="mt-4 pt-4 border-t border-line-soft">
              <div className="flex items-baseline justify-between text-xs mb-2">
                <span className="text-moon-600">加权吻合度</span>
                <span className={`tnum font-bold text-lg ${rate >= 70 ? "text-jade-400" : rate >= 50 ? "text-gold-400" : "text-cinnabar-400"}`}>{rate.toFixed(0)}%</span>
              </div>
              <div className="h-1.5 bg-night-700 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-jade-500 via-gold-500 to-cinnabar-500 transition-all duration-500" style={{ width: `${rate}%` }} />
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                {(Object.keys(FACT_STATES) as FactState[]).map((s) => (
                  <span key={s} style={{ color: FACT_STATES[s].color }}>
                    {FACT_STATES[s].label} <b className="tnum">{cnt(s)}</b>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 对照表 */}
        <div className="border border-line bg-night-900/50">
          {facts.length === 0 ? (
            <div className="p-10 text-center text-sm text-moon-600">
              <div className="font-display text-4xl text-night-600 mb-3">虚位以待</div>
              尚无录入。左侧录入一段真实经历，<br className="hidden sm:block" />
              即可与卷四「由因推果」逐条对勘。
            </div>
          ) : (
            <div className="divide-y divide-line-soft">
              {facts.map((f) => {
                const dy = b.dayun.find((d) => f.year >= d.startYear && f.year < d.startYear + 10) ?? null;
                const y = liunianOf(f.year, b.dayGz, dy?.gz ?? null);
                return (
                  <div key={f.id} className="p-4 hover:bg-night-800/40 transition-colors">
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                      <span className="tnum font-bold text-moon-100 text-sm">{f.year}</span>
                      <span className="border border-line px-1.5 py-0.5 text-moon-500">{f.cat}</span>
                      <span className="font-serifc text-moon-200">{f.text}</span>
                      <button onClick={() => remove(f.id)} className="ml-auto text-moon-700 hover:text-cinnabar-400 transition-colors text-xs" aria-label="删除">
                        ✕ 撤
                      </button>
                    </div>
                    <div className="text-xs text-moon-500 leading-relaxed mb-2.5">
                      <span className="text-moon-600">盘面：</span>
                      <b className="text-gold-300 font-serifc tnum">{fmtGz(y.gz)}</b>
                      <span className="ml-1.5">{y.stemGod}·{y.branchMainGod}</span>
                      {dy && <span className="ml-1.5 text-moon-600">（{fmtGz(dy.gz)}运内）</span>}
                      {y.tags.length > 0 && <span className="ml-1.5 text-cinnabar-400/90">{y.tags.join("、")}</span>}
                      <span className="ml-1.5 font-serifc text-moon-500">— {liunianLine(y)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(FACT_STATES) as FactState[]).map((s) => (
                        <button key={s} onClick={() => setState(f.id, s)}
                          className="chip-btn text-[11px] border px-2.5 py-1"
                          style={
                            f.state === s
                              ? { color: FACT_STATES[s].color, borderColor: FACT_STATES[s].color, background: FACT_STATES[s].color + "1c" }
                              : { color: "#66708a", borderColor: "#22304c" }
                          }>
                          {FACT_STATES[s].label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
