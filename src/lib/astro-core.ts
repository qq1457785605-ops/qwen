/* ============================================================
 * 命理全鉴 · 排盘引擎 (Phase0 + Phase1 + Phase2)
 * 四柱八字：天文节气定界 + 真太阳时校正 + 大运 + 旺衰格局喜用
 * 所有时间内部以「北京时 wall-clock 的 UTC 表示」运算，绝对时刻另换算。
 * ============================================================ */

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
export const ELEMENTS = ["木", "火", "土", "金", "水"];

/** 干→五行（木火土金水 = 0..4） */
export const STEM_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
/** 支→五行（本气） */
export const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

export const ELEMENT_COLORS: Record<number, string> = {
  0: "#58a06c",
  1: "#d1503a",
  2: "#c99a4b",
  3: "#e3dcc8",
  4: "#5c82c4",
};

export const mod = (n: number, m: number) => ((n % m) + m) % m;
const RAD = Math.PI / 180;
const norm360 = (x: number) => mod(x, 360);

/* ---------------- 藏干（本/中/余气，权重） ---------------- */
export const HIDDEN: Record<number, { g: number; w: number }[]> = {
  0: [{ g: 9, w: 1 }],
  1: [{ g: 5, w: 0.6 }, { g: 9, w: 0.3 }, { g: 7, w: 0.1 }],
  2: [{ g: 0, w: 0.6 }, { g: 2, w: 0.3 }, { g: 4, w: 0.1 }],
  3: [{ g: 1, w: 1 }],
  4: [{ g: 4, w: 0.6 }, { g: 1, w: 0.3 }, { g: 9, w: 0.1 }],
  5: [{ g: 2, w: 0.6 }, { g: 6, w: 0.3 }, { g: 4, w: 0.1 }],
  6: [{ g: 1, w: 0.7 }, { g: 5, w: 0.3 }],
  7: [{ g: 5, w: 0.6 }, { g: 1, w: 0.3 }, { g: 0, w: 0.1 }],
  8: [{ g: 6, w: 0.6 }, { g: 8, w: 0.3 }, { g: 4, w: 0.1 }],
  9: [{ g: 7, w: 1 }],
  10: [{ g: 4, w: 0.6 }, { g: 7, w: 0.3 }, { g: 1, w: 0.1 }],
  11: [{ g: 8, w: 0.7 }, { g: 0, w: 0.3 }],
};

/* ---------------- 纳音（三十对） ---------------- */
export const NAYIN = [
  "海中金", "炉中火", "大林木", "路旁土", "剑锋金", "山头火",
  "涧下水", "城头土", "白蜡金", "杨柳木", "泉中水", "屋上土",
  "霹雳火", "松柏木", "长流水", "砂中金", "山下火", "平地木",
  "壁上土", "金箔金", "覆灯火", "天河水", "大驿土", "钗钏金",
  "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水",
];
export const nayinOf = (gz: number) => NAYIN[Math.floor(mod(gz, 60) / 2)];

/* ---------------- 十神 ---------------- */
export type God = "比肩" | "劫财" | "食神" | "伤官" | "偏财" | "正财" | "七杀" | "正官" | "偏印" | "正印";
export function tenGod(dayG: number, otherG: number): God {
  const de = STEM_ELEMENT[dayG];
  const oe = STEM_ELEMENT[otherG];
  const same = dayG % 2 === otherG % 2;
  if (de === oe) return same ? "比肩" : "劫财";
  if ((de + 1) % 5 === oe) return same ? "食神" : "伤官";
  if ((de + 2) % 5 === oe) return same ? "偏财" : "正财";
  if ((oe + 2) % 5 === de) return same ? "七杀" : "正官";
  return same ? "偏印" : "正印";
}
export const GOD_SHORT: Record<God, string> = {
  比肩: "比", 劫财: "劫", 食神: "食", 伤官: "伤", 偏财: "才", 正财: "财", 七杀: "杀", 正官: "官", 偏印: "枭", 正印: "印",
};

/* ---------------- 天文：太阳黄经 & 节气 ---------------- */
export function toJD(ms: number) { return ms / 86400000 + 2440587.5; }
export function fromJD(jd: number) { return Math.round((jd - 2440587.5) * 86400000); }

/** 低精度太阳视黄经（Meeus，误差约 0.01°，节气时刻误差 <15 分钟） */
export function sunLon(jd: number): number {
  const T = (jd - 2451545) / 36525;
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const Om = (125.04 - 1934.136 * T) * RAD;
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(Om));
}

/** 求某年太阳到达指定黄经的儒略日（牛顿迭代） */
export function termJD(year: number, lon: number): number {
  let jd = toJD(Date.UTC(year, 2, 20, 12)) + (norm360(lon) / 360) * 365.25;
  for (let i = 0; i < 12; i++) {
    const diff = mod(lon - sunLon(jd) + 180, 360) - 180;
    if (Math.abs(diff) < 1e-8) break;
    jd += diff * (365.25 / 360);
  }
  return jd;
}

/** 十二节（月界）。lon 为节界黄经，month 为所起月支序。 */
export const JIE_TERMS: { name: string; lon: number; month: number }[] = [
  { name: "立春", lon: 315, month: 2 },
  { name: "惊蛰", lon: 345, month: 3 },
  { name: "清明", lon: 15, month: 4 },
  { name: "立夏", lon: 45, month: 5 },
  { name: "芒种", lon: 75, month: 6 },
  { name: "小暑", lon: 105, month: 7 },
  { name: "立秋", lon: 135, month: 8 },
  { name: "白露", lon: 165, month: 9 },
  { name: "寒露", lon: 195, month: 10 },
  { name: "立冬", lon: 225, month: 11 },
  { name: "大雪", lon: 255, month: 0 },
  { name: "小寒", lon: 285, month: 1 },
];

export interface JieMark { name: string; month: number; year: number; bjMs: number }

/** 生成覆盖目标时刻前后两年的节表（bjMs：北京时 wall-clock 表示） */
export function jieListAround(centerBjMs: number): JieMark[] {
  const y = new Date(centerBjMs).getUTCFullYear();
  const out: JieMark[] = [];
  for (let yy = y - 1; yy <= y + 1; yy++) {
    for (const t of JIE_TERMS) {
      const utcMs = fromJD(termJD(yy, t.lon));
      out.push({ name: t.name, month: t.month, year: yy, bjMs: utcMs + 8 * 3600000 });
    }
  }
  return out.sort((a, b) => a.bjMs - b.bjMs);
}

/** 均时差（分钟） */
export function eotMinutes(ms: number): number {
  const d = new Date(ms);
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const n = Math.floor((ms - start) / 86400000);
  const B = (360 / 365) * (n - 81) * RAD;
  return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
}

export interface TrueSolar { bjMs: number; deltaMin: number; lngMin: number; eot: number }

/** 真太阳时校正（输入为北京时 wall-clock） */
export function trueSolarTime(bjMs: number, lng: number): TrueSolar {
  const lngMin = (lng - 120) * 4;
  const eot = eotMinutes(bjMs);
  const deltaMin = lngMin + eot;
  return { bjMs: bjMs + deltaMin * 60000, deltaMin, lngMin, eot };
}

/* ---------------- 神煞 ---------------- */
const TIANYI: Record<number, number[]> = { 0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7], 5: [0, 8], 6: [1, 7], 7: [2, 6], 8: [5, 3], 9: [5, 3] };
const WENCHANG: number[] = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
const LU_SHEN: number[] = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const YANGREN: number[] = [3, 4, 6, 7, 6, 7, 9, 10, 0, 1];
const SANHE: number[][] = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]; // 申子辰 亥卯未 寅午戌 巳酉丑
export function shenshaOf(dayStem: number, dayBranch: number) {
  const group = SANHE.findIndex((g) => g.includes(dayBranch));
  const g = group < 0 ? 0 : group;
  return {
    天乙贵人: TIANYI[dayStem],
    文昌贵人: [WENCHANG[dayStem]],
    禄神: [LU_SHEN[dayStem]],
    羊刃: [YANGREN[dayStem]],
    驿马: [(SANHE[g][0] + 6) % 12],
    华盖: [SANHE[g][2]],
    咸池桃花: [(SANHE[g][0] + 1) % 12],
    劫煞: [(SANHE[g][0] + 9) % 12],
  } as Record<string, number[]>;
}
export function kongwangOf(dayGz: number): number[] {
  const xunStart = dayGz - (dayGz % 10);
  return [(xunStart + 10) % 12, (xunStart + 11) % 12];
}

/* ---------------- 六合 / 六冲 ---------------- */
export const LIUHE: [number, number][] = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
export function relationOf(a: number, b: number): string[] {
  const r: string[] = [];
  if (a === b) r.push("伏吟");
  if (mod(a - b, 12) === 6) r.push("冲");
  if (LIUHE.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) r.push("合");
  return r;
}

/* ---------------- 数据结构 ---------------- */
export interface PillarDetail {
  label: string;
  stem: number;
  branch: number;
  gz: number;
  stemGod: God | "日主";
  hiddenGods: { g: number; w: number; god: God }[];
  nayin: string;
  found: string[]; // 该支所带神煞
}
export interface DayunItem { gz: number; stem: number; branch: number; startYear: number; startAge: number; stemGod: God; branchGod: God; isCurrent: boolean }
export interface LiunianItem { year: number; gz: number; stem: number; branch: number; stemGod: God; branchMainGod: God; tags: string[]; dayunGz: number | null }

export interface BaziResult {
  subject: { name: string; gender: "male" | "female" };
  clockBjMs: number;
  lng: number;
  tst: TrueSolar;
  tstText: string;
  pillars: PillarDetail[]; // 年 月 日 时
  yearGz: number; monthGz: number; dayGz: number; hourGz: number;
  monthTerm: string;
  baziYear: number;
  kongwang: number[];
  shensha: { name: string; branches: number[]; hits: string[] }[];
  wuxingCount: Record<number, number>;
  support: number; oppose: number; ratio: number;
  strength: "身强" | "身弱" | "中和";
  deLing: boolean;
  geju: string;
  gejuNote: string;
  xi: number[];   // 喜用五行
  ji: number[];   // 忌五行
  dayun: DayunItem[];
  dayunDir: 1 | -1;
  startAgeYears: number; startAgeMonths: number;
}

const fmtGz = (gz: number) => STEMS[gz % 10] + BRANCHES[gz % 12];
export { fmtGz };

function bjText(bjMs: number): string {
  const d = new Date(bjMs);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}
export { bjText };

/* ---------------- 主排盘 ---------------- */
export function computeBazi(name: string, bjMs: number, lng: number, gender: "male" | "female"): BaziResult {
  const tst = trueSolarTime(bjMs, lng);
  const d = new Date(tst.bjMs);
  let hour = d.getUTCHours();

  // 日柱基准（23 时起按次日）
  let dayBase = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  if (hour >= 23) dayBase += 86400000;
  const days = Math.round((dayBase - Date.UTC(2000, 0, 1)) / 86400000);
  const dayGz = mod(days + 54, 60);
  const dayStem = dayGz % 10;
  const dayBranch = dayGz % 12;

  // 时柱
  const hourBranch = hour >= 23 || hour < 1 ? 0 : Math.floor((hour + 1) / 2);
  const hourStem = mod((dayStem % 5) * 2 + hourBranch, 10);
  const hourGz = hourStem * 6 % 60; // placeholder replaced below
  const hourGzReal = (() => { // 干支序号：同余方程组 n%10=stem, n%12=branch
    for (let n = 0; n < 60; n++) if (n % 10 === hourStem && n % 12 === hourBranch) return n;
    return 0;
  })();
  void hourGz;

  // 月柱（节气定界）
  const jies = jieListAround(tst.bjMs);
  let prev = jies[0];
  let next = jies[jies.length - 1];
  for (let i = 0; i < jies.length; i++) {
    if (jies[i].bjMs <= tst.bjMs) prev = jies[i];
    if (jies[i].bjMs > tst.bjMs && next === jies[jies.length - 1] && jies[i].bjMs > prev.bjMs) { next = jies[i]; break; }
  }
  const baziYear = prev.name === "小寒" ? prev.year - 1 : prev.year;
  const yearGz = mod(baziYear - 4, 60);
  const yearStem = yearGz % 10;
  const monthBranch = prev.month;
  const monthStem = mod((yearStem % 5) * 2 + 2 + mod(monthBranch - 2, 12), 10);
  const monthGz = (() => { for (let n = 0; n < 60; n++) if (n % 10 === monthStem && n % 12 === monthBranch) return n; return 0; })();

  // 大运
  const dir: 1 | -1 = yearStem % 2 === 0 ? (gender === "male" ? 1 : -1) : gender === "male" ? -1 : 1;
  const refMs = dir === 1 ? next.bjMs : prev.bjMs;
  const ageDays = Math.abs(refMs - tst.bjMs) / 86400000;
  const startAge = ageDays / 3;
  const startAgeYears = Math.floor(startAge);
  const startAgeMonths = Math.round((startAge - startAgeYears) * 12);
  const birthYear = new Date(bjMs).getUTCFullYear();
  const dayunStartYear = birthYear + Math.round(startAge);

  const nowBj = Date.now() + 8 * 3600000;
  const nowYear = new Date(nowBj).getUTCFullYear();
  const dayun: DayunItem[] = [];
  for (let i = 1; i <= 9; i++) {
    const gz = mod(monthGz + dir * i, 60);
    const stem = gz % 10; const branch = gz % 12;
    const sy = dayunStartYear + (i - 1) * 10;
    dayun.push({
      gz, stem, branch, startYear: sy,
      startAge: Math.round(startAge) + (i - 1) * 10,
      stemGod: tenGod(dayStem, stem),
      branchGod: tenGod(dayStem, HIDDEN[branch][0].g),
      isCurrent: nowYear >= sy && nowYear < sy + 10,
    });
  }

  // 柱详情
  const mkPillar = (label: string, stem: number, branch: number, isDay = false): PillarDetail => {
    const gz = (() => { for (let n = 0; n < 60; n++) if (n % 10 === stem && n % 12 === branch) return n; return 0; })();
    return {
      label, stem, branch, gz,
      stemGod: isDay ? "日主" : tenGod(dayStem, stem),
      hiddenGods: HIDDEN[branch].map((h) => ({ ...h, god: tenGod(dayStem, h.g) })),
      nayin: nayinOf(gz),
      found: [],
    };
  };
  const pillars = [
    mkPillar("年柱", yearStem, yearGz % 12),
    mkPillar("月柱", monthStem, monthBranch),
    mkPillar("日柱", dayStem, dayBranch, true),
    mkPillar("时柱", hourStem, hourBranch),
  ];

  // 神煞
  const ssRaw = shenshaOf(dayStem, dayBranch);
  const shensha = Object.entries(ssRaw).map(([k, branches]) => {
    const hits: string[] = [];
    pillars.forEach((p) => { if (branches.includes(p.branch)) hits.push(p.label.replace("柱", "支")); });
    return { name: k, branches, hits };
  });
  const kongwang = kongwangOf(dayGz);

  // 五行统计（干支藏干加权，不含日干自身）
  const wuxingCount: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  let support = 0, oppose = 0;
  const dm = STEM_ELEMENT[dayStem];
  const feed = (g: number, w: number) => {
    const e = STEM_ELEMENT[g];
    wuxingCount[e] = (wuxingCount[e] || 0) + w;
    if (e === dm || (e + 1) % 5 === dm) support += w; else oppose += w;
  };
  pillars.forEach((p, idx) => {
    if (idx !== 2) feed(p.stem, 1); // 日干不计入扶抑
    p.hiddenGods.forEach((h) => feed(h.g, h.w * (idx === 1 ? 1.25 : 1)));
  });
  wuxingCount[STEM_ELEMENT[dayStem]] += 1; // 日主自身计入五行盘点
  const monthMainEl = STEM_ELEMENT[HIDDEN[monthBranch][0].g];
  const deLing = monthMainEl === dm || (monthMainEl + 1) % 5 === dm;
  let ratio = support / (support + oppose);
  ratio += monthMainEl === dm ? 0.06 : (monthMainEl + 1) % 5 === dm ? 0.04 : (monthMainEl + 2) % 5 === dm ? -0.05 : 0;
  ratio = Math.min(0.97, Math.max(0.03, ratio));
  const strength: BaziResult["strength"] = ratio > 0.54 ? "身强" : ratio < 0.46 ? "身弱" : "中和";

  // 格局
  const monthMainGod = tenGod(dayStem, HIDDEN[monthBranch][0].g);
  let geju: string;
  let gejuNote: string;
  const lu = LU_SHEN[dayStem];
  const ren = YANGREN[dayStem];
  if (monthBranch === lu) { geju = "建禄格"; gejuNote = "月令为日干之禄，比劫当权，自力更生之象，喜财官透出成格。"; }
  else if (monthBranch === ren) { geju = "羊刃格"; gejuNote = "月令坐刃，气势刚烈，最喜官杀制刃成格，行运忌再逢刃地。"; }
  else if (monthMainGod === "比肩" || monthMainGod === "劫财") { geju = "月劫格"; gejuNote = "月令比劫分权，须以食伤泄秀或财官制化为用。"; }
  else { geju = monthMainGod + "格"; gejuNote = GEJU_NOTES[monthMainGod] ?? ""; }

  // 喜用
  let xi: number[];
  let ji: number[];
  if (strength === "身强") {
    xi = [(dm + 1) % 5, (dm + 2) % 5, (dm + 3) % 5]; // 食伤 财 官杀
    ji = [dm, (dm + 4) % 5];
  } else if (strength === "身弱") {
    xi = [(dm + 4) % 5, dm]; // 印 比
    ji = [(dm + 1) % 5, (dm + 2) % 5, (dm + 3) % 5];
  } else {
    xi = ratio >= 0.5 ? [(dm + 2) % 5, (dm + 1) % 5] : [(dm + 4) % 5, dm];
    ji = xi === undefined ? [] : [0, 1, 2, 3, 4].filter((e) => !xi.includes(e)).slice(0, 2);
  }

  return {
    subject: { name, gender },
    clockBjMs: bjMs, lng, tst,
    tstText: bjText(tst.bjMs),
    pillars, yearGz, monthGz, dayGz, hourGz: hourGzReal,
    monthTerm: prev.name, baziYear,
    kongwang, shensha,
    wuxingCount, support, oppose, ratio, strength, deLing,
    geju, gejuNote, xi, ji,
    dayun, dayunDir: dir, startAgeYears, startAgeMonths,
  };
}

const GEJU_NOTES: Partial<Record<God, string>> = {
  正官: "月令正官，官星当权。官主贵气与约束，喜财印相扶、日主有气，忌伤官见官与刑冲破害。",
  七杀: "月令七杀，杀星秉令。杀主威权与压力，身强可任杀成格，最宜食神制杀或印星化杀。",
  正印: "月令正印，印绶护身。印主学识、名望与荫庇，喜官杀生印、忌财星坏印。",
  偏印: "月令偏印，枭神夺食之虞。偏印主偏门才智与孤高，喜偏财制枭、食神有护。",
  食神: "月令食神，食神吐秀。食主才艺、口福与从容，喜生财成格，忌枭神夺食。",
  伤官: "月令伤官，伤官泄秀。伤主才华、锋芒与变革，喜佩印或生财，忌见官无制。",
  正财: "月令正财，财星当权。财主产业与务实，喜身强任财、食伤生财，忌比劫争夺。",
  偏财: "月令偏财，众人之财。偏财主流动财缘与经营手腕，喜身旺有库，忌劫财透干。",
};

/* ---------------- 流年 / 建除 ---------------- */
export function liunianOf(year: number, dayGz: number, dayunGz: number | null): LiunianItem {
  const gz = mod(year - 4, 60);
  const stem = gz % 10; const branch = gz % 12;
  const dayStem = dayGz % 10; const dayBranch = dayGz % 12;
  const stemGod = tenGod(dayStem, stem);
  const branchMainGod = tenGod(dayStem, HIDDEN[branch][0].g);
  const tags: string[] = [];
  relationOf(branch, dayBranch).forEach((r) => tags.push(r + "日支"));
  relationOf(branch, dayGz % 12).length; // noop
  relationOf(stem, dayStem).forEach((r) => { if (r === "伏吟") tags.push("干同"); });
  if (dayunGz !== null) {
    relationOf(branch, dayunGz % 12).forEach((r) => tags.push(r + "运支"));
    if (gz === dayunGz) tags.push("岁运并临");
  }
  return { year, gz, stem, branch, stemGod, branchMainGod, tags, dayunGz };
}

export const JIANCHU = ["建", "除", "满", "平", "定", "执", "破", "危", "成", "收", "开", "闭"];
export const JIANCHU_YI: Record<string, string[]> = {
  建: ["上任", "动土", "开基"], 除: ["扫除", "求医", "解除"], 满: ["祈福", "纳财", "开业"],
  平: ["修整", "协商", "养息"], 定: ["签约", "定亲", "谋划"], 执: ["捕捉", "立约", "守成"],
  破: ["破旧", "拆卸", "止损"], 危: ["静守", "避险", "祈福"], 成: ["签约", "嫁娶", "开市"],
  收: ["收纳", "结账", "进人口"], 开: ["开业", "开工", "出行"], 闭: ["闭藏", "修缮", "总结"],
};
export const JIANCHU_JI: Record<string, string[]> = {
  建: ["安葬", "远行"], 除: ["开市", "嫁娶"], 满: ["词讼", "动土"], 平: ["嫁娶", "祭祀"],
  定: ["词讼", "出行"], 执: ["开仓", "远行"], 破: ["签约", "投资"], 危: ["登高", "开市"],
  成: ["词讼", "拆卸"], 收: ["安葬", "开渠"], 开: ["安葬", "破土"], 闭: ["开市", "出行"],
};

/** 今日干支（以真实当前时刻，换算北京时） */
export function todayInfo() {
  const nowBj = Date.now() + 8 * 3600000;
  const d = new Date(nowBj);
  const dayBase = d.getUTCHours() >= 23 ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + 86400000 : Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const days = Math.round((dayBase - Date.UTC(2000, 0, 1)) / 86400000);
  const dayGz = mod(days + 54, 60);
  const jies = jieListAround(nowBj);
  let prev = jies[0];
  for (const j of jies) if (j.bjMs <= nowBj) prev = j;
  const jianchu = JIANCHU[mod((dayGz % 12) - prev.month, 12)];
  const monthGz = (() => {
    const yearGz = mod((prev.name === "小寒" ? prev.year - 1 : prev.year) - 4, 60);
    const ms = mod((yearGz % 10) % 5 * 2 + 2 + mod(prev.month - 2, 12), 10);
    for (let n = 0; n < 60; n++) if (n % 10 === ms && n % 12 === prev.month) return n;
    return 0;
  })();
  return { nowBj, dayGz, monthGz, jianchu, monthBranch: prev.month, monthTerm: prev.name };
}
