/* ============================================================
 * 紫微专卷适配层（Phase1）
 * iztro 安星 → 结构化盘面；附十四主星星性库与年干四化表
 * ============================================================ */
import { astro } from "iztro";
import { BRANCHES } from "./astro-core";

export type ZiweiChart = ReturnType<typeof astro.bySolar>;

/** 以真太阳时后的北京时 wall-clock 起盘 */
export function castZiwei(correctedBjMs: number, gender: "male" | "female"): ZiweiChart {
  const d = new Date(correctedBjMs);
  let h = d.getUTCHours();
  let ms = correctedBjMs;
  if (h >= 23) { ms += 3600000; h = 0; }
  const dd = new Date(ms);
  const dateStr = `${dd.getUTCFullYear()}-${dd.getUTCMonth() + 1}-${dd.getUTCDate()}`;
  const timeIndex = h === 0 ? 0 : Math.floor((h + 1) / 2);
  return astro.bySolar(dateStr, timeIndex, gender === "male" ? "男" : "女", true, "zh-CN");
}

/** 4×4 盘面网格位置：branch index → [row, col] */
export const GRID_POS: Record<number, [number, number]> = {
  5: [0, 0], 6: [0, 1], 7: [0, 2], 8: [0, 3],
  4: [1, 0], 9: [1, 3],
  3: [2, 0], 10: [2, 3],
  2: [3, 0], 1: [3, 1], 0: [3, 2], 11: [3, 3],
};
export const branchIdx = (b: string) => BRANCHES.indexOf(b.replace(/^早|^晚/, ""));

/** 主星星性库（用于命宫主星论断与合参） */
export const STAR_LORE: Record<string, { element: string; temper: "刚" | "柔" | "中"; text: string }> = {
  紫微: { element: "土", temper: "刚", text: "帝座之星，主尊贵、领导与自尊心。入命者气度沉稳、好掌权柄，得百官朝拱则格局宏阔，孤君无辅则易流于孤高。" },
  天机: { element: "木", temper: "柔", text: "益算之宿，主机谋、思辨与变动。入命者心思敏捷、善谋划，唯星性浮动，一生多动少静，宜以专长立身。" },
  太阳: { element: "火", temper: "刚", text: "官禄之主，主光明、博爱与名声。入命者性情爽朗、好施予，庙旺主贵显，落陷则劳心劳力、先难后成。" },
  武曲: { element: "金", temper: "刚", text: "正财之星，主刚毅、决断与财赋。入命者重然诺、能任事，宜实业与金融，性刚易折，须济以柔和。" },
  天同: { element: "水", temper: "柔", text: "福德之星，主温和、享受与化解。入命者性缓有福、善协调，唯进取心稍弱，逢煞激反能奋发。" },
  廉贞: { element: "火", temper: "刚", text: "次桃花与囚星并论，主才辩、傲气与情感浓烈。入命者自尊心强、手段明快，庙旺主威权，落陷防感情纠葛。" },
  天府: { element: "土", temper: "中", text: "南斗主星、财库之宿，主稳重、守成与包容。入命者器量宽宏、善理财守业，一生多得助力，唯稍欠开创锐气。" },
  太阴: { element: "水", temper: "柔", text: "财星兼桃花，主聪慧、细腻与内敛。入命者心思缜密、审美清雅，庙旺主田宅丰足，落陷则多思多虑。" },
  贪狼: { element: "木", temper: "中", text: "正桃花与欲望之星，主才艺、交际与求知。入命者多才多艺、善应世情，逢火铃反主横发，耽于享乐则浮荡。" },
  巨门: { element: "水", temper: "中", text: "暗曜主口舌，主辩才、研究与是非。入命者观察入微、口才出众，宜以口为业，化忌则防口舌官非。" },
  天相: { element: "水", temper: "柔", text: "印星之宿，主忠厚、调和与辅佐。入命者重情义、善周旋，财荫夹印则一生安稳，刑忌夹印则多掣肘。" },
  天梁: { element: "土", temper: "中", text: "荫星主寿，主清高、原则与逢凶化吉。入命者老成持重、好管闲事，遇难呈祥但先历风波，宜监察、医药之业。" },
  七杀: { element: "金", temper: "刚", text: "将星主肃杀，主魄力、开创与孤克。入命者果敢敢为、独立不惧，一生起伏较大，朝斗仰斗则成大器。" },
  破军: { element: "水", temper: "刚", text: "耗星主破坏与重建，主变革、冲劲与除旧布新。入命者不安现状、敢破敢立，成也萧何败也萧何，化禄则开创有成。" },
};

/** 年干四化表 */
export const SIHUA: Record<string, [string, string, string, string]> = {
  甲: ["廉贞", "破军", "武曲", "太阳"],
  乙: ["天机", "天梁", "紫微", "太阴"],
  丙: ["天同", "天机", "文昌", "廉贞"],
  丁: ["太阴", "天同", "天机", "巨门"],
  戊: ["贪狼", "太阴", "右弼", "天机"],
  己: ["武曲", "贪狼", "天梁", "文曲"],
  庚: ["太阳", "武曲", "太阴", "天同"],
  辛: ["巨门", "太阳", "文曲", "文昌"],
  壬: ["天梁", "紫微", "左辅", "武曲"],
  癸: ["破军", "巨门", "太阴", "贪狼"],
};

/** 亮度序（由强到弱） */
export const BRIGHTNESS = ["庙", "旺", "得", "利", "平", "不", "陷"];

/** 十二宫名顺序 */
export const PALACE_NAMES = ["命宫", "兄弟", "夫妻", "子女", "财帛", "疾厄", "迁移", "仆役", "官禄", "田宅", "福德", "父母"];
