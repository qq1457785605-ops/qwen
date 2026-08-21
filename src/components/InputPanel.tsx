import { useState } from "react";

export interface Subject {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  lng: number;
  gender: "male" | "female";
}

export const CITIES: { name: string; lng: number }[] = [
  { name: "北京", lng: 116.4 }, { name: "上海", lng: 121.47 }, { name: "广州", lng: 113.26 },
  { name: "深圳", lng: 114.06 }, { name: "成都", lng: 104.07 }, { name: "杭州", lng: 120.16 },
  { name: "西安", lng: 108.94 }, { name: "武汉", lng: 114.3 }, { name: "南京", lng: 118.79 },
  { name: "重庆", lng: 106.55 }, { name: "天津", lng: 117.2 }, { name: "哈尔滨", lng: 126.53 },
  { name: "沈阳", lng: 123.43 }, { name: "青岛", lng: 120.38 }, { name: "郑州", lng: 113.62 },
  { name: "长沙", lng: 112.94 }, { name: "福州", lng: 119.3 }, { name: "昆明", lng: 102.71 },
  { name: "乌鲁木齐", lng: 87.62 }, { name: "拉萨", lng: 91.14 }, { name: "台北", lng: 121.56 },
  { name: "香港", lng: 114.17 }, { name: "东京", lng: 139.69 }, { name: "新加坡", lng: 103.82 },
  { name: "伦敦", lng: -0.13 }, { name: "纽约", lng: -74.0 },
];

const PRESETS: Subject[] = [
  { name: "吴一波", date: "1998-04-12", time: "14:00", lng: 116.4, gender: "male" },
  { name: "林晚晴", date: "1992-09-08", time: "06:30", lng: 113.26, gender: "female" },
  { name: "陈砚舟", date: "1985-11-21", time: "23:30", lng: 121.47, gender: "male" },
];

const fieldCls =
  "w-full bg-night-900/80 border border-line px-3 py-2 text-sm text-moon-100 outline-none transition-colors focus:border-gold-500/70 hover:border-moon-700";

export default function InputPanel({
  value, onChange, onGenerate, generating,
}: {
  value: Subject;
  onChange: (s: Subject) => void;
  onGenerate: () => void;
  generating: boolean;
}) {
  const [lngCustom, setLngCustom] = useState(false);
  const city = CITIES.find((c) => Math.abs(c.lng - value.lng) < 0.005);

  return (
    <div className="panel relative overflow-hidden">
      <div className="absolute -right-8 -top-8 seal h-24 w-24 rotate-12 rounded-full opacity-[0.16] grid place-items-center text-3xl select-none">
        鉴
      </div>
      <div className="panel-hd flex items-center justify-between px-5 py-3.5">
        <div>
          <div className="font-display text-lg text-gold-400 leading-tight">立案输入</div>
          <div className="text-[11px] text-moon-600 tracking-widest mt-0.5">SUBJECT INTAKE · 单次会话</div>
        </div>
        <span className="text-[10px] border border-line text-moon-600 px-2 py-1 tracking-widest">Phase 0</span>
      </div>

      <div className="p-5 space-y-4">
        <div>
          <label className="block text-[11px] text-moon-600 tracking-[0.2em] mb-1.5">姓名</label>
          <input
            className={fieldCls}
            value={value.name}
            maxLength={12}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            placeholder="档案署名"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-moon-600 tracking-[0.2em] mb-1.5">公历生日</label>
            <input
              type="date"
              className={fieldCls}
              value={value.date}
              min="1900-01-01"
              max="2026-12-31"
              onChange={(e) => onChange({ ...value, date: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[11px] text-moon-600 tracking-[0.2em] mb-1.5">出生时间（北京时）</label>
            <input
              type="time"
              className={fieldCls}
              value={value.time}
              onChange={(e) => onChange({ ...value, time: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-moon-600 tracking-[0.2em] mb-1.5">出生地（定经度）</label>
          <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
            <select
              className={fieldCls + " appearance-none cursor-pointer"}
              value={lngCustom ? "__custom" : (city?.name ?? "__custom")}
              onChange={(e) => {
                const c = CITIES.find((x) => x.name === e.target.value);
                if (c) { setLngCustom(false); onChange({ ...value, lng: c.lng }); }
                else setLngCustom(true);
              }}
            >
              {CITIES.map((c) => (
                <option key={c.name} value={c.name}>{c.name} · {c.lng.toFixed(2)}°</option>
              ))}
              <option value="__custom">自定义经度…</option>
            </select>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                step="0.01"
                min="-180"
                max="180"
                className={fieldCls + " w-24 text-right tnum"}
                value={value.lng}
                onFocus={() => setLngCustom(true)}
                onChange={(e) => onChange({ ...value, lng: Number(e.target.value) || 0 })}
              />
              <span className="text-xs text-moon-600">°</span>
            </div>
          </div>
          <p className="text-[11px] text-moon-700 mt-1.5">
            经度用于真太阳时校正：每差 1° 约 4 分钟，叠加当日均时差。
          </p>
        </div>

        <div>
          <label className="block text-[11px] text-moon-600 tracking-[0.2em] mb-1.5">性别（定大运顺逆）</label>
          <div className="grid grid-cols-2 gap-2">
            {([["male", "乾造 · 男"], ["female", "坤造 · 女"]] as const).map(([g, label]) => (
              <button
                key={g}
                onClick={() => onChange({ ...value, gender: g })}
                className={`chip-btn border px-3 py-2 text-sm tracking-[0.25em] ${
                  value.gender === g
                    ? "border-gold-500/80 bg-gold-500/10 text-gold-300"
                    : "border-line text-moon-600 hover:text-moon-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="gold-rule" />

        <div>
          <div className="text-[11px] text-moon-600 tracking-[0.2em] mb-2">示例档案（点击载入）</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => { onChange(p); setLngCustom(false); }}
                className={`chip-btn text-xs border px-2.5 py-1.5 ${
                  value.name === p.name && value.date === p.date
                    ? "border-cinnabar-500/70 text-cinnabar-400 bg-cinnabar-500/10"
                    : "border-line text-moon-500 hover:text-moon-200 hover:border-moon-700"
                }`}
              >
                {p.name} · {p.date.slice(0, 4)} · {p.gender === "male" ? "乾" : "坤"}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={generating || !value.name || !value.date || !value.time}
          className="chip-btn group relative w-full overflow-hidden border border-gold-500/70 bg-gradient-to-r from-gold-600/25 via-gold-500/15 to-gold-600/25 px-4 py-3.5 text-gold-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="absolute inset-0 bg-gold-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative font-display text-lg tracking-[0.4em] pl-2">
            {generating ? "排盘中…" : "起盘 · 生成全鉴"}
          </span>
        </button>
        <p className="text-[10px] text-moon-700 text-center tracking-wider -mt-1">
          Phase0 真太阳时 → Phase1 排盘 → Phase2 推演 → Phase3 成鉴
        </p>
      </div>
    </div>
  );
}
