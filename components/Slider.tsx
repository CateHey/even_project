"use client";

interface SliderProps {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  /** small explainer shown under the row — the "every data request explained" promise */
  why?: string;
}

export function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  format,
  why,
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="rounded-2xl border border-line bg-white/60 p-5">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <label className="text-sm font-semibold text-ink">{label}</label>
          {hint && <p className="text-xs text-muted">{hint}</p>}
        </div>
        <span className="font-serif text-2xl font-semibold tabular-nums text-terra">
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-4"
        style={{
          background: `linear-gradient(to right, #C2563B ${pct}%, #F4ECE1 ${pct}%)`,
        }}
        aria-label={label}
      />
      {why && (
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
          <span className="mt-px text-terra">ⓘ</span> {why}
        </p>
      )}
    </div>
  );
}
