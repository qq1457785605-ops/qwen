import { useCallback, useEffect, useRef, useState } from "react";
import InputPanel, { Subject } from "./components/InputPanel";
import DailyFortune from "./components/DailyFortune";
import { Vol01, Vol02, Vol03, Vol04, Vol05 } from "./components/Volumes";
import { computeBazi, fmtGz, BRANCHES, STEMS, BaziResult, todayInfo } from "./lib/astro-core";
import { castZiwei } from "./lib/ziwei";
import { buildMarkdown, FactItem } from "./lib/report";

interface Result {
  bazi: BaziResult;
  ziwei: any;
  lockedAt: string;
  stamped: boolean;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const NAV = [
  { id: "vol-01", label: "壹 · 子平八字" },
  { id: "vol-02", label: "贰 · 紫微专卷" },
  { id: "vol-03", label: "叁 · 四系合参" },
  { id: "vol-04", label: "肆 · 前瞻推导" },
  { id: "vol-05", label: "伍 · 事实核对" },
];

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } },
      { threshold: 0.06 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

/** 十二辰璇玑环 */
function SkyRing({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <g className="ring-spin">
        <circle cx="200" cy="200" r="192" fill="none" stroke="#d8b46a" strokeOpacity="0.16" strokeDasharray="2 7" />
        <circle cx="200" cy="200" r="150" fill="none" stroke="#d8b46a" strokeOpacity="0.22" />
        <circle cx="200" cy="200" r="108" fill="none" stroke="#d1503a" strokeOpacity="0.16" strokeDasharray="1 5" />
        {BRANCHES.map((b, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const x = 200 + Math.cos(a) * 170;
          const y = 200 + Math.sin(a) * 170;
          const x2 = 200 + Math.cos(a) * 188;
          const y2 = 200 + Math.sin(a) * 188;
          return (
            <g key={b}>
              <line x1={x2} y1={y2} x2={200 + Math.cos(a) * 196} y2={200 + Math.sin(a) * 196} stroke="#d8b46a" strokeOpacity="0.3" />
              <text x={x} y={y} fill="#d8b46a" fillOpacity="0.5" fontSize="13" textAnchor="middle" dominantBaseline="central" fontFamily="Noto Serif SC, serif">{b}</text>
            </g>
          );
        })}
        {Array.from({ length: 28 }).map((_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return <circle key={i} cx={200 + Math.cos(a) * 129} cy={200 + Math.sin(a) * 129} r="1.3" fill="#8aa7e0" fillOpacity="0.5" />;
        })}
      </g>
      <g className="ring-spin rev">
        <circle cx="200" cy="200" r="60" fill="none" stroke="#6b8fd4" strokeOpacity="0.25" strokeDasharray="10 6" />
      </g>
      <circle cx="200" cy="200" r="3" fill="#d1503a" className="star-pulse" />
    </svg>
  );
}

export default function App() {
  const [subject, setSubject] = useState<Subject>({ name: "吴一波", date: "1998-04-12", time: "14:00", lng: 116.4, gender: "male" });
  const [result, setResult] = useState<Result | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [facts, setFacts] = useState<FactItem[]>([]);
  const [activeVol, setActiveVol] = useState("vol-01");
  const [toast, setToast] = useState("");
  const tokenRef = useRef(0);
  const toastTimer = useRef<number>(0);

  const factsKey = useCallback(
    (s: Subject) => `qianjian_facts_v1_${s.name}_${s.date}_${s.time}`,
    []
  );

  const generate = useCallback(async (s: Subject) => {
    if (!s.name || !s.date || !s.time) return;
    const token = ++tokenRef.current;
    setGenerating(true);
    setResult(null);
    setLogs([]);
    const push = (line: string) => setLogs((prev) => (tokenRef.current === token ? [...prev, line] : prev));

    try {
      const [y, mo, d] = s.date.split("-").map(Number);
      const [hh, mm] = s.time.split(":").map(Number);
      const bjMs = Date.UTC(y, mo - 1, d, hh, mm);

      push(`▸ Phase 0 · 输入校验：${s.name}｜${s.date} ${s.time}（北京时）｜λ=${s.lng.toFixed(2)}°｜${s.gender === "male" ? "乾造" : "坤造"}`);
      await sleep(240);

      const bazi = computeBazi(s.name, bjMs, s.lng, s.gender);
      const sign = bazi.tst.deltaMin >= 0 ? "+" : "";
      push(`▸ Phase 0 · 真太阳时校正：${bazi.tstText}（Δ${sign}${bazi.tst.deltaMin.toFixed(1)}分 = 经差${sign}${bazi.tst.lngMin.toFixed(1)} + 均时差${bazi.tst.eot >= 0 ? "+" : ""}${bazi.tst.eot.toFixed(1)}）`);
      await sleep(260);
      push(`▸ Phase 1 · 四柱锁定：${fmtGz(bazi.yearGz)} ${fmtGz(bazi.monthGz)} ${fmtGz(bazi.dayGz)} ${fmtGz(bazi.hourGz)}｜${bazi.monthTerm}节后${BRANCHES[bazi.pillars[1].branch]}月`);
      await sleep(260);

      const chart = castZiwei(bazi.tst.bjMs, s.gender);
      push(`▸ Phase 1 · 紫微安星：${chart?.fiveElementsClass ?? "—"}｜命宫${chart?.soul ?? "—"}｜身宫${chart?.body ?? "—"}｜十四主星 + 辅煞杂曜就位`);
      await sleep(260);
      push(`▸ Phase 2 · 旺衰推演：${bazi.strength}（扶抑比 ${bazi.ratio.toFixed(2)}${bazi.deLing ? "·得令" : ""}）｜立「${bazi.geju}」｜喜${bazi.xi.map((e) => ["木", "火", "土", "金", "水"][e]).join("")}`);
      await sleep(260);
      push(`▸ Phase 2 · 大运${bazi.dayunDir === 1 ? "顺排" : "逆排"}：${bazi.startAgeYears}岁${bazi.startAgeMonths}月起运｜现行「${fmtGz(bazi.dayun.find((x) => x.isCurrent)?.gz ?? bazi.dayun[0].gz)}」`);
      await sleep(240);
      push(`▸ Phase 3 · 报告生成：卷一～卷五 + 四系合参 ${Math.min(5, 3 + ((chart?.palaces ?? []).length > 0 ? 2 : 0))} 项 + 每日运势引擎`);
      await sleep(300);
      push(`■ 已锁定 · PhaseA 预注册完成 —— 档案编号 QJ-${String(bjMs).slice(0, 10)}`);

      if (tokenRef.current !== token) return;
      setResult({ bazi, ziwei: chart, lockedAt: new Date().toLocaleTimeString("zh-CN", { hour12: false }), stamped: true });
      try {
        const stored = localStorage.getItem(factsKey(s));
        setFacts(stored ? (JSON.parse(stored) as FactItem[]) : []);
      } catch { setFacts([]); }
    } finally {
      if (tokenRef.current === token) setGenerating(false);
    }
  }, [factsKey]);

  // 首次载入：以示例档案自动起盘
  useEffect(() => {
    const t = setTimeout(() => generate(subject), 420);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 事实核对持久化
  useEffect(() => {
    if (result) localStorage.setItem(factsKey(subject), JSON.stringify(facts));
  }, [facts, result, subject, factsKey]);

  // 卷次导航 scroll-spy
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveVol(e.target.id); });
      },
      { rootMargin: "-32% 0px -60% 0px" }
    );
    NAV.forEach((n) => { const el = document.getElementById(n.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [result]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  };

  const exportMd = () => {
    if (!result) return;
    const md = buildMarkdown(result.bazi, result.ziwei, facts);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `全鉴v3_${result.bazi.subject.name}_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("全鉴 v3 · Markdown 已导出");
  };

  const copyMd = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildMarkdown(result.bazi, result.ziwei, facts));
      showToast("全鉴全文已复制到剪贴板");
    } catch {
      showToast("复制失败，请改用导出");
    }
  };

  const today = todayInfo();
  const b = result?.bazi;

  return (
    <div className="sky-bg relative min-h-screen">
      <div className="starlayer" />
      <div className="starlayer b" />

      {/* ===== 顶栏 ===== */}
      <header className="sticky top-0 z-40 border-b border-line bg-night-950/85 backdrop-blur">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-3.5">
          <div className="seal h-10 w-10 grid place-items-center text-xl leading-none rotate-[-5deg] shrink-0">全鑑</div>
          <div className="leading-tight">
            <div className="font-display text-xl text-moon-100">命理全鉴 <span className="text-gold-500 text-sm">· 自动生成系统</span></div>
            <div className="text-[9px] tracking-[0.34em] text-moon-600">ZIPING × ZIWEI × CROSS-AUDIT PIPELINE</div>
          </div>
          <div className="ml-auto hidden md:flex items-center gap-4 text-[11px] text-moon-600">
            <span className="border border-line px-2 py-1 tnum">引擎 v3.0 · sxtwl 口径</span>
            <span className="tnum">今日 <b className="text-gold-400 font-serifc">{fmtGz(today.dayGz)}</b> · {today.monthTerm}月「{today.jianchu}」</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-jade-500 opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-jade-500" />
            </span>
          </div>
        </div>
      </header>

      {/* ===== 卷次导航 ===== */}
      <nav className="sticky top-16 z-30 border-b border-line bg-night-950/80 backdrop-blur">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={`shrink-0 px-3 py-3 text-xs tracking-wider border-b-2 transition-colors ${
                activeVol === n.id
                  ? "border-gold-500 text-gold-300"
                  : "border-transparent text-moon-600 hover:text-moon-300"
              }`}
            >
              {n.label}
            </a>
          ))}
          <div className="ml-auto flex items-center gap-2 py-1.5 pl-3 shrink-0">
            <button onClick={copyMd} disabled={!result}
              className="chip-btn text-[11px] border border-line text-moon-500 hover:text-moon-200 px-3 py-1.5 disabled:opacity-35">
              复制全文
            </button>
            <button onClick={exportMd} disabled={!result}
              className="chip-btn text-[11px] border border-cinnabar-500/70 bg-cinnabar-500/10 text-cinnabar-400 px-3 py-1.5 disabled:opacity-35">
              ⇩ 导出全鉴 .md
            </button>
          </div>
        </div>
      </nav>

      {/* ===== 主体 ===== */}
      <main className="relative max-w-[1240px] mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[336px_1fr] gap-6 items-start">
        {/* 左栏 */}
        <aside className="space-y-6 lg:sticky lg:top-[132px]">
          <InputPanel value={subject} onChange={setSubject} onGenerate={() => generate(subject)} generating={generating} />
          {result && b ? <DailyFortune b={b} /> : (
            <div className="panel p-5 text-center text-xs text-moon-600">
              <SkyRing className="mx-auto h-24 w-24 opacity-60 mb-2" />
              起盘后，每日运势引擎将按本命喜用逐时运转。
            </div>
          )}
        </aside>

        {/* 右栏 */}
        <div className="min-w-0 space-y-10">
          {/* 排盘终端 */}
          <Reveal>
            <div className="panel font-mono text-[12px] leading-relaxed">
              <div className="panel-hd px-4 py-2.5 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-cinnabar-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-gold-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-jade-500/80" />
                <span className="ml-2 text-[10px] tracking-[0.3em] text-moon-600">PIPELINE · run_fulljian.py</span>
                <span className="ml-auto text-[10px] text-moon-700 tnum">
                  {generating ? "RUNNING…" : result ? `DONE ${result.lockedAt}` : "IDLE"}
                </span>
              </div>
              <div className="px-4 py-3.5 min-h-[122px]">
                {logs.length === 0 && !generating && (
                  <div className="text-moon-700">$ 等待立案输入……（左侧填写后点击「起盘 · 生成全鉴」）</div>
                )}
                {logs.map((l, i) => (
                  <div key={i} className={`log-line ${l.startsWith("■") ? "text-cinnabar-400 font-bold" : "text-gold-400/90"}`}>{l}</div>
                ))}
                {generating && <div className="text-gold-500 cursor-blink" />}
              </div>
            </div>
          </Reveal>

          {/* 锁定盘总览 */}
          {result && b && (
            <Reveal>
              <div className="relative panel overflow-hidden">
                <SkyRing className="absolute -right-24 -top-28 h-[380px] w-[380px] opacity-40 pointer-events-none" />
                <div className="relative p-5 sm:p-7">
                  <div className="flex flex-wrap items-start gap-6">
                    <div className="min-w-[210px]">
                      <div className="flex items-center gap-3">
                        <h1 className="font-display text-4xl sm:text-5xl text-moon-100 leading-none">{b.subject.name}</h1>
                        <span className="seal px-2 py-1.5 text-xs leading-none rotate-[5deg]">
                          {b.subject.gender === "male" ? "乾造" : "坤造"}
                        </span>
                      </div>
                      <div className="mt-4 space-y-1.5 text-xs text-moon-500">
                        <div>公历 <b className="text-moon-200 tnum">{new Date(b.clockBjMs).toISOString().slice(0, 16).replace("T", " ")}</b>（北京时）</div>
                        <div>真太阳时 <b className="text-gold-400 tnum">{b.tstText}</b></div>
                        <div>经度 <b className="text-moon-200 tnum">{b.lng.toFixed(2)}°</b> · {b.monthTerm}节后 <b className="text-moon-200">{BRANCHES[b.pillars[1].branch]}月</b></div>
                        <div>大运 <b className="text-moon-200">{b.dayunDir === 1 ? "顺行" : "逆行"}</b> · <b className="text-moon-200 tnum">{b.startAgeYears}岁{b.startAgeMonths}月</b>起运</div>
                      </div>
                      <div className="mt-5 flex items-center gap-3">
                        <div className={`seal px-3 py-2 text-sm tracking-[0.25em] leading-none rotate-[-6deg] ${result.stamped ? "stamp-in" : ""}`}>
                          已锁定
                        </div>
                        <div className="text-[10px] text-moon-600 leading-relaxed">
                          PhaseA 预注册盘<br />锁定于 <span className="tnum text-moon-400">{result.lockedAt}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-[260px]">
                      <div className="grid grid-cols-4 gap-2">
                        {[...b.pillars].reverse().map((p, i) => (
                          <div key={i} className={`text-center border px-1 py-3 bg-night-950/50 ${p.stemGod === "日主" ? "border-gold-500/70" : "border-line"}`}>
                            <div className="text-[10px] text-moon-600 tracking-widest">{["时柱", "日柱", "月柱", "年柱"][i]}</div>
                            <div className="font-serifc font-black text-3xl sm:text-4xl text-moon-100 leading-tight mt-1">
                              {STEMS[p.stem]}<span className={p.stemGod === "日主" ? "text-gold-400" : ""}>{BRANCHES[p.branch]}</span>
                            </div>
                            <div className="text-[10px] text-moon-600 mt-1">{p.nayin}</div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                        {[`日主 ${STEMS[b.pillars[2].stem]}${["木", "火", "土", "金", "水"][[0, 0, 1, 1, 2, 2, 3, 3, 4, 4][b.pillars[2].stem]]}`, b.strength, b.geju, `喜${b.xi.map((e) => ["木", "火", "土", "金", "水"][e]).join("")}`, `忌${b.ji.map((e) => ["木", "火", "土", "金", "水"][e]).join("")}`].map((t) => (
                          <span key={t} className="border border-gold-500/40 bg-gold-500/[0.07] text-gold-300 px-2 py-1">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          {/* 五卷 */}
          {result && b ? (
            <div className="space-y-14">
              <Reveal><Vol01 b={b} /></Reveal>
              <Reveal><Vol02 b={b} chart={result.ziwei} /></Reveal>
              <Reveal><Vol03 b={b} chart={result.ziwei} /></Reveal>
              <Reveal><Vol04 b={b} /></Reveal>
              <Reveal><Vol05 b={b} facts={facts} onFacts={setFacts} /></Reveal>

              <footer className="border-t border-line pt-6 pb-10 text-[11px] text-moon-700 leading-relaxed">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="seal-ghost seal px-2 py-1 text-[10px] tracking-[0.3em] rotate-[-3deg]">仅供研究</span>
                  <span className="tracking-widest text-moon-600">DISCLAIMER</span>
                </div>
                本系统输出为传统命理文化的结构化排演结果：节气依天文黄经推算（Meeus 低精度公式，误差约一刻钟），紫微依 iztro 安星，
                四柱依 sxtwl 通行口径。全部论断仅供应答自我探索与研究参考，不构成医疗、投资、法律或任何人生决策建议。
                <div className="mt-2 text-moon-700/70">命理全鉴自动生成系统 v3.0 · Phase0–Phase3 全流水线 · 排盘结果可复现</div>
              </footer>
            </div>
          ) : (
            !generating && (
              <div className="panel p-12 text-center">
                <SkyRing className="mx-auto h-40 w-40 opacity-70 mb-4" />
                <div className="font-display text-2xl text-moon-400 mb-2">虚盘以待</div>
                <p className="text-xs text-moon-600 leading-relaxed">
                  输入姓名、生辰、经度与性别，系统将依次完成真太阳时校正、四柱与紫微排盘、<br className="hidden sm:block" />
                  旺衰格局推演，并生成五卷全鉴与每日运势。
                </p>
              </div>
            )
          )}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rise-in">
          <div className="border border-gold-500/60 bg-night-900/95 text-gold-300 text-sm px-5 py-3 shadow-[0_10px_40px_-10px_rgba(216,180,106,0.4)] backdrop-blur">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
