/* ============================================================
 * 报告生成层（Phase3）：跨体系合参 / 前瞻推导 / 每日运势 / Markdown 全鉴
 * ============================================================ */
import {
  BaziResult, ELEMENTS, STEMS, BRANCHES, fmtGz,
  liunianOf, todayInfo, tenGod, STEM_ELEMENT, HIDDEN, relationOf,
  JIANCHU_YI, JIANCHU_JI, mod,
} from "./astro-core";
import { STAR_LORE, SIHUA } from "./ziwei";

export type FactState = "match" | "mismatch" | "partial" | "unverified";
export interface FactItem { id: string; year: number; cat: string; text: string; state: FactState }
export const FACT_STATES: Record<FactState, { label: string; color: string }> = {
  match: { label: "符合", color: "#6faa8f" },
  partial: { label: "部分符合", color: "#d8b46a" },
  mismatch: { label: "不符", color: "#d1503a" },
  unverified: { label: "待考", color: "#8b93a7" },
};
export const FACT_CATS = ["事业", "财运", "感情", "健康", "学业", "家庭", "其他"];

/** 取某宫主星（origin major） */
export function palaceMajors(chart: any, name: string): any[] {
  const p = (chart?.palaces ?? []).find((x: any) => x.name === name);
  if (!p) return [];
  return (p.majorStars ?? []).filter((s: any) => s.type === "major" && s.scope === "origin");
}
export function palaceAll(chart: any, name: string): any {
  return (chart?.palaces ?? []).find((x: any) => x.name === name) ?? null;
}

/* ---------------- 卷03 · 四体系合参 ---------------- */
export interface CrossItem { title: string; ziping: string; ziwei: string; verdict: "双盘互证" | "部分互证" | "两说并存"; text: string }

export function buildCross(b: BaziResult, chart: any): CrossItem[] {
  const out: CrossItem[] = [];
  const dm = STEM_ELEMENT[b.pillars[2].stem];
  const dmName = ELEMENTS[dm];

  // 1. 五行局 × 日主
  const ju: string = chart?.fiveElementsClass ?? "";
  const juEl = ELEMENTS.find((e) => ju.includes(e)) ?? "";
  if (juEl) {
    const ji = ELEMENTS.indexOf(juEl);
    const rel = ji === dm ? "比和同气" : (ji + 1) % 5 === dm ? "局生日主" : (dm + 1) % 5 === ji ? "日主泄于局" : (ji + 2) % 5 === dm ? "局克日主" : "日主制局";
    const good = b.xi.includes(ji) || rel === "局生日主" || rel === "比和同气";
    out.push({
      title: "五行局 × 日主旺衰",
      ziping: `日主${STEMS[b.pillars[2].stem]}属${dmName}，判定「${b.strength}」`,
      ziwei: `${ju}（局属${juEl}）`,
      verdict: good ? "双盘互证" : "部分互证",
      text: `${rel}。${good ? "紫微立局与子平扶抑方向一致，命造底气与盘局气场同频，论断置信度上调。" : "局气与日主喜用略有参差，主外在格局与内在禀赋需经磨合方能共振，宜以子平喜用为体、斗数局气为用。"}`,
    });
  }

  // 2. 命宫主星星性 × 身强身弱
  const majors = palaceMajors(chart, "命宫");
  const tempers = majors.map((s: any) => STAR_LORE[s.name]?.temper ?? "中");
  const gang = tempers.filter((t) => t === "刚").length;
  const rou = tempers.filter((t) => t === "柔").length;
  if (majors.length) {
    const starSide = gang > rou ? "刚" : rou > gang ? "柔" : "中";
    const match = (b.strength === "身强" && starSide !== "柔") || (b.strength === "身弱" && starSide !== "刚");
    out.push({
      title: "身强身弱 × 命宫星性",
      ziping: `扶抑比分 ${b.ratio.toFixed(2)}，判「${b.strength}」${b.deLing ? "（得令）" : ""}`,
      ziwei: `命宫${majors.map((s: any) => s.name).join("、")}，星性偏${starSide}`,
      verdict: match ? "双盘互证" : "两说并存",
      text: match
        ? "子平谓日主能任/需扶，斗数命宫星性与之同调：性格底盘与能量结构互相印证，行为模式可依此合论。"
        : "能量面与星性面呈张力：外在星性强势而日主偏弱（或反之），主表里节奏不一，需大运调停方显从容。",
    });
  }

  // 3. 喜用五行 × 命宫主星五行
  if (majors.length) {
    const starEls = [...new Set(majors.map((s: any) => STAR_LORE[s.name]?.element).filter(Boolean))] as string[];
    const hitXi = starEls.filter((e) => b.xi.includes(ELEMENTS.indexOf(e)));
    const hitJi = starEls.filter((e) => b.ji.includes(ELEMENTS.indexOf(e)));
    out.push({
      title: "喜用五行 × 命宫星曜五行",
      ziping: `喜用：${b.xi.map((e) => ELEMENTS[e]).join("、")}；忌：${b.ji.map((e) => ELEMENTS[e]).join("、")}`,
      ziwei: `命宫主星属${starEls.join("、")}`,
      verdict: hitXi.length ? "双盘互证" : hitJi.length ? "两说并存" : "部分互证",
      text: hitXi.length
        ? `命宫${hitXi.join("、")}气恰为喜用，主先天盘自带药引：性格倾向即是用神方向，顺势而为即可得力。`
        : hitJi.length
          ? `命宫星曜带${hitJi.join("、")}气，与忌神同位：天赋所在恰是执念所在，需以克制与纪律转化，忌纵其性。`
          : "星曜五行与喜用无直接生克，两盘各自成说，宜以行运验证为主。",
    });
  }

  // 4. 格局 × 官禄宫
  const career = palaceMajors(chart, "官禄宫").length ? palaceMajors(chart, "官禄宫") : palaceMajors(chart, "官禄");
  if (career.length) {
    const names = career.map((s: any) => s.name);
    const talentStars = ["天机", "巨门", "贪狼", "天梁", "太阴"];
    const wealthStars = ["武曲", "天府", "太阳", "紫微", "廉贞"];
    const isTalent = names.some((n: string) => talentStars.includes(n));
    const g = b.geju;
    const fit = (g.startsWith("食") || g.startsWith("伤")) ? isTalent : (g.startsWith("财") || g.startsWith("官") || g.startsWith("杀")) ? names.some((n: string) => wealthStars.includes(n)) : true;
    out.push({
      title: "子平格局 × 官禄宫星群",
      ziping: `立「${g}」${g.includes("禄") || g.includes("刃") ? "，自力之格" : ""}`,
      ziwei: `官禄宫${names.join("、")}${career[0].brightness ? `（${career[0].brightness}）` : ""}`,
      verdict: fit ? "双盘互证" : "部分互证",
      text: fit
        ? "格局意向与官禄宫星群气质同向：职业路径可按「格局为主轴、宫星为行业象」合断，减少两盘口径分歧。"
        : "格局主轴与官禄星群意象不完全同向：主事业需跨域嫁接（如技术+管理、专业+经营），反成复合优势。",
    });
  }

  // 5. 日支 × 夫妻宫
  const dayBranchGod = b.pillars[2].hiddenGods[0].god;
  const spouse = palaceMajors(chart, "夫妻宫");
  if (spouse.length) {
    const sp = spouse.map((s: any) => s.name);
    const soft = sp.some((n: string) => (STAR_LORE[n]?.temper ?? "中") === "柔");
    out.push({
      title: "日支配偶星 × 夫妻宫",
      ziping: `日支藏${dayBranchGod}，${dayBranchGod.includes("财") ? "财为男命妻星" : dayBranchGod.includes("官") ? "官为女命夫星" : "宫位为先"}`,
      ziwei: `夫妻宫${sp.join("、")}${spouse[0].mutagen ? `（${spouse[0].name}化${spouse[0].mutagen}）` : ""}`,
      verdict: "部分互证",
      text: soft
        ? "夫妻宫星性偏柔，关系中以情致、体恤为主线；子平配偶宫之十神定其缘分深浅与出现时机，两盘合看取「质」与「时」。"
        : "夫妻宫星性偏刚，关系中主见与边界感较强；相处之道在以柔济刚，岁运逢合则感情升温。",
    });
  }
  return out;
}

/* ---------------- 卷04 · 由因推果前瞻 ---------------- */
export function forecastYears(b: BaziResult, fromYear: number, count = 16): ReturnType<typeof liunianOf>[] {
  const out: ReturnType<typeof liunianOf>[] = [];
  for (let y = fromYear; y < fromYear + count; y++) {
    const dy = b.dayun.find((d) => y >= d.startYear && y < d.startYear + 10) ?? null;
    out.push(liunianOf(y, b.dayGz, dy ? dy.gz : null));
  }
  return out;
}

const GOD_THEME: Record<string, string> = {
  比肩: "同侪协力、自立门户之机，亦主分财", 劫财: "合作与争夺并见，财来财去宜守约",
  食神: "才艺得展、口福从容，利于创作与表达", 伤官: "锋芒毕露、破旧立新，防口舌是非",
  偏财: "流动财缘活跃，经营交际有得", 正财: "正财稳进，置业签约之象",
  七杀: "压力即权力，攻坚升迁之机，防小人与过劳", 正官: "贵人提携、名位可期，宜守规矩",
  偏印: "偏门学问、转型思考之年，防孤僻多疑", 正印: "文书、学业、名誉之喜，贵人荫庇",
};
export function liunianLine(y: ReturnType<typeof liunianOf>): string {
  const base = `${GOD_THEME[y.stemGod]}。`;
  const extra: string[] = [];
  if (y.tags.includes("冲日支")) extra.push("冲动夫妻宫/家宅，主变动、迁动或聚散");
  if (y.tags.includes("合日支")) extra.push("合动日支，人缘与情缘升温，谋事易成");
  if (y.tags.includes("岁运并临")) extra.push("岁运并临，人生大节点，宜郑重抉择");
  if (y.tags.includes("冲运支")) extra.push("流年冲大运，运程换挡，先动后安");
  if (y.tags.includes("合运支")) extra.push("流年合大运，顺势借力，事半功倍");
  return base + (extra.length ? extra.join("；") + "。" : "");
}

/* ---------------- 每日运势引擎 ---------------- */
export interface DailyFortune {
  dayGz: number; dayText: string; monthText: string; monthTerm: string;
  jianchu: string; score: number; stars: number;
  yi: string[]; ji: string[]; lines: string[]; luckyEl: string;
}
export function buildFortune(b: BaziResult): DailyFortune {
  const t = todayInfo();
  let score = 58;
  const dayStemEl = STEM_ELEMENT[t.dayGz % 10];
  const dayBrMainEl = STEM_ELEMENT[HIDDEN[t.dayGz % 12][0].g];
  if (b.xi.includes(dayStemEl)) score += 16;
  if (b.ji.includes(dayStemEl)) score -= 12;
  if (b.xi.includes(dayBrMainEl)) score += 10;
  if (b.ji.includes(dayBrMainEl)) score -= 8;
  const relDay = relationOf(t.dayGz % 12, b.dayGz % 12);
  if (relDay.includes("冲")) score -= 14;
  if (relDay.includes("合")) score += 10;
  const relYear = relationOf(t.dayGz % 12, b.yearGz % 12);
  if (relYear.includes("冲")) score -= 6;
  if (b.shensha.find((s) => s.name === "天乙贵人")?.branches.includes(t.dayGz % 12)) score += 8;
  score = Math.max(22, Math.min(97, Math.round(score)));
  const stars = Math.max(1, Math.min(5, Math.round(score / 19)));
  const lines: string[] = [];
  lines.push(
    score >= 75 ? "日辰之气与命局喜用相得，今日宜主动出击，要事优先安排在上午。" :
    score >= 55 ? "日气平顺，按部就班即可有成，傍晚后渐入佳境。" :
    "日辰带克泄之气，今日宜守不宜攻，重要决定可顺延一日。"
  );
  const dayBranch = t.dayGz % 12;
  const dayGod = tenGod(b.pillars[2].stem, HIDDEN[dayBranch][0].g);
  lines.push(`今日日支主气为「${dayGod}」：${GOD_THEME[dayGod].split("，")[0]}。`);
  lines.push(
    b.shensha.find((s) => s.name === "天乙贵人")?.branches.includes(dayBranch)
      ? "贵人星临日支，逢难有人助，宜多走动、多开口。"
      : relDay.includes("合") ? "日支合入命局，人和之日，宜谈事、约见、修复关系。" : relDay.includes("冲") ? "日支冲动本命，防行程变更与器物磕碰，动中求稳。" : "神煞无冲无合，平常心即是上上签。"
  );
  return {
    dayGz: t.dayGz, dayText: fmtGz(t.dayGz), monthText: fmtGz(t.monthGz), monthTerm: t.monthTerm,
    jianchu: t.jianchu, score, stars,
    yi: JIANCHU_YI[t.jianchu] ?? ["守常"], ji: JIANCHU_JI[t.jianchu] ?? ["妄动"],
    lines, luckyEl: ELEMENTS[b.xi[0] ?? 0],
  };
}

/* ---------------- Markdown 全鉴输出 ---------------- */
export function buildMarkdown(b: BaziResult, chart: any, facts: FactItem[]): string {
  const L: string[] = [];
  const P = (s = "") => L.push(s);
  const dm = b.pillars[2];
  const f = buildFortune(b);
  const cross = buildCross(b, chart);
  const nowYear = new Date(Date.now() + 8 * 3600000).getUTCFullYear();
  const years = forecastYears(b, nowYear, 16);
  const soul = chart?.soul ?? ""; const bodyP = chart?.body ?? "";
  const ju = chart?.fiveElementsClass ?? "";
  const yearStem = STEMS[b.yearGz % 10];
  const sh = SIHUA[yearStem];

  P(`# 命理全鉴 v3 · ${b.subject.name}`);
  P();
  P(`> **档案编号**：QJ-${b.subject.name}-${String(b.clockBjMs).slice(0, 10)}`);
  P(`> **锁定时间**：${new Date().toLocaleString("zh-CN", { hour12: false })}（PhaseA 预注册锁定盘）`);
  P(`> **输入**：${b.subject.name}｜公历 ${new Date(b.clockBjMs).toISOString().slice(0, 16).replace("T", " ")}（北京时）｜出生地经度 ${b.lng.toFixed(2)}°E｜${b.subject.gender === "male" ? "乾造" : "坤造"}`);
  P(`> **真太阳时**：${b.tstText}（经度差 ${b.tst.lngMin >= 0 ? "+" : ""}${b.tst.lngMin.toFixed(1)} 分，均时差 ${b.tst.eot >= 0 ? "+" : ""}${b.tst.eot.toFixed(1)} 分，合计 ${b.tst.deltaMin >= 0 ? "+" : ""}${b.tst.deltaMin.toFixed(1)} 分）`);
  P();
  P(`## 卷一 · 子平八字`);
  P();
  P(`| 柱 | 年柱 | 月柱 | 日柱 | 时柱 |`);
  P(`|---|---|---|---|---|`);
  P(`| 十神 | ${b.pillars[0].stemGod} | ${b.pillars[1].stemGod} | **日主** | ${b.pillars[3].stemGod} |`);
  P(`| 天干 | ${STEMS[b.pillars[0].stem]} | ${STEMS[b.pillars[1].stem]} | **${STEMS[dm.stem]}** | ${STEMS[b.pillars[3].stem]} |`);
  P(`| 地支 | ${BRANCHES[b.pillars[0].branch]} | ${BRANCHES[b.pillars[1].branch]} | ${BRANCHES[dm.branch]} | ${BRANCHES[b.pillars[3].branch]} |`);
  P(`| 藏干 | ${b.pillars[0].hiddenGods.map((h) => `${STEMS[h.g]}(${h.god})`).join(" ")} | ${b.pillars[1].hiddenGods.map((h) => `${STEMS[h.g]}(${h.god})`).join(" ")} | ${dm.hiddenGods.map((h) => `${STEMS[h.g]}(${h.god})`).join(" ")} | ${b.pillars[3].hiddenGods.map((h) => `${STEMS[h.g]}(${h.god})`).join(" ")} |`);
  P(`| 纳音 | ${b.pillars[0].nayin} | ${b.pillars[1].nayin} | ${dm.nayin} | ${b.pillars[3].nayin} |`);
  P();
  P(`- **月令**：${b.monthTerm}节后 ${BRANCHES[b.pillars[1].branch]}月司令　**空亡**：${b.kongwang.map((k) => BRANCHES[k]).join("、")}`);
  P(`- **五行盘点**：${ELEMENTS.map((e, i) => `${e}${b.wuxingCount[i].toFixed(1)}`).join("｜")}`);
  P(`- **旺衰**：扶抑比 ${b.ratio.toFixed(2)} → **${b.strength}**${b.deLing ? "（得令）" : ""}`);
  P(`- **格局**：**${b.geju}**　${b.gejuNote}`);
  P(`- **喜用**：${b.xi.map((e) => ELEMENTS[e]).join("、")}；**忌**：${b.ji.map((e) => ELEMENTS[e]).join("、")}`);
  P(`- **神煞**：${b.shensha.map((s) => `${s.name}→${s.branches.map((x) => BRANCHES[x]).join("")}${s.hits.length ? `（见${s.hits.join("、")}）` : ""}`).join("；")}`);
  P();
  P(`### 大运（${b.dayunDir === 1 ? "顺行" : "逆行"}，${b.startAgeYears}岁${b.startAgeMonths}个月起运）`);
  P();
  P(`| 大运 | ${b.dayun.slice(0, 8).map((d) => `${fmtGz(d.gz)}${d.isCurrent ? "**◀**" : ""}`).join(" | ")} |`);
  P(`|---|${b.dayun.slice(0, 8).map(() => "---").join("|")}|`);
  P(`| 年份 | ${b.dayun.slice(0, 8).map((d) => `${d.startYear}-${d.startYear + 9}`).join(" | ")} |`);
  P(`| 十神 | ${b.dayun.slice(0, 8).map((d) => `${d.stemGod}/${d.branchGod}`).join(" | ")} |`);
  P();
  P(`## 卷二 · 紫微专卷`);
  P();
  P(`- **命宫**：${soul}　**身宫**：${bodyP}　**五行局**：${ju}`);
  const lifeMajors = palaceMajors(chart, "命宫");
  if (lifeMajors.length) {
    P(`- **命宫主星**：${lifeMajors.map((s: any) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? `[化${s.mutagen}]` : ""}`).join("、")}`);
    lifeMajors.forEach((s: any) => { if (STAR_LORE[s.name]) P(`  - ${STAR_LORE[s.name].text}`); });
  }
  P(`- **生年四化**（${yearStem}干）：${sh?.[0]}化禄、${sh?.[1]}化权、${sh?.[2]}化科、${sh?.[3]}化忌`);
  P();
  P(`| 宫位 | 干支 | 主星 |`);
  P(`|---|---|---|`);
  (chart?.palaces ?? []).forEach((p: any) => {
    const m = (p.majorStars ?? []).filter((s: any) => s.type === "major" && s.scope === "origin");
    P(`| ${p.name}${p.isBodyPalace ? "（身）" : ""} | ${p.heavenlyStem}${p.earthlyBranch} | ${m.length ? m.map((s: any) => `${s.name}${s.brightness ? s.brightness : ""}${s.mutagen ? "化" + s.mutagen : ""}`).join("、") : "（空宫）"} |`);
  });
  P();
  P(`## 卷三 · 四体系合参`);
  P();
  P(`| # | 合参项 | 子平 | 紫微 | 裁决 |`);
  P(`|---|---|---|---|---|`);
  cross.forEach((c, i) => P(`| ${i + 1} | ${c.title} | ${c.ziping} | ${c.ziwei} | **${c.verdict}** |`));
  P();
  cross.forEach((c) => { P(`- **${c.title}**：${c.text}`); });
  P();
  P(`## 卷四 · 由因推果前瞻推导（${nowYear} 起）`);
  P();
  P(`> 本卷仅由盘面向前推演，不参考任何已知经历，留待卷五核对。`);
  P();
  P(`| 流年 | 干支 | 十神 | 推演 |`);
  P(`|---|---|---|---|`);
  years.forEach((y) => P(`| ${y.year} | ${fmtGz(y.gz)}${y.tags.length ? `（${y.tags.join("，")}）` : ""} | ${y.stemGod}/${y.branchMainGod} | ${liunianLine(y)} |`));
  P();
  P(`## 卷五 · 事实 × 推断核对表`);
  P();
  if (facts.length === 0) {
    P(`（尚未录入经历。请在系统界面录入后导出。）`);
  } else {
    P(`| 年份 | 类别 | 经历 | 该年推断 | 裁决 |`);
    P(`|---|---|---|---|---|`);
    facts.forEach((fct) => {
      const y = liunianOf(fct.year, b.dayGz, (b.dayun.find((d) => fct.year >= d.startYear && fct.year < d.startYear + 10) ?? null)?.gz ?? null);
      P(`| ${fct.year} | ${fct.cat} | ${fct.text} | ${fmtGz(y.gz)} ${y.stemGod}/${y.branchMainGod}${y.tags.length ? `（${y.tags.join("，")}）` : ""} | ${FACT_STATES[fct.state].label} |`);
    });
    const n = facts.length;
    const m = facts.filter((x) => x.state === "match").length;
    const p = facts.filter((x) => x.state === "partial").length;
    P();
    P(`**核对率**：${n} 条｜符合 ${m}｜部分 ${p}｜加权吻合度 ${((m + p * 0.5) / n * 100).toFixed(0)}%`);
  }
  P();
  P(`## 附 · 每日运势（今日）`);
  P();
  P(`- 今日 ${f.dayText}（${f.monthTerm}月·建除「${f.jianchu}」）｜评分 **${f.score}**/100（${"★".repeat(f.stars)}${"☆".repeat(5 - f.stars)}）`);
  P(`- 宜：${f.yi.join("、")}；忌：${f.ji.join("、")}`);
  f.lines.forEach((l) => P(`- ${l}`));
  P();
  P(`---`);
  P(`*本鉴由「命理全鉴自动生成系统 v1.0」排演：sxtwl 口径节气定界 · 真太阳时校正 · iztro 安星。仅供应答自我探索之研究参考，不构成任何医疗、投资与人生决策建议。*`);
  return L.join("\n");
}

export { mod };
