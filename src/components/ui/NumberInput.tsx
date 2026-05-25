import { cn } from "@/lib/cn";
import { HiMinus, HiPlus } from "react-icons/hi2";

interface Props {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  error?: string;
  className?: string;
  disabled?: boolean;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  error,
  className,
  disabled,
}: Props) {
  function decrement() {
    const next = value - step;
    if (next >= min) onChange(next);
  }

  function increment() {
    const next = value + step;
    if (next <= max) onChange(next);
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label className="text-sm font-medium text-slate-600">{label}</label>
      )}
      <div
        className={cn(
          "flex items-center h-10 rounded-lg border bg-white overflow-hidden",
          error ? "border-error" : "border-slate-300",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        <button
          type="button"
          onClick={decrement}
          disabled={disabled || value <= min}
          className="h-full px-3 flex items-center justify-center text-slate-500 hover:bg-slate-100 active:bg-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <HiMinus className="w-4 h-4" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            if (!isNaN(n) && n >= min && n <= max) onChange(n);
          }}
          disabled={disabled}
          className="flex-1 h-full text-center text-sm font-medium text-slate-800 border-x border-slate-300 focus:outline-none bg-transparent min-w-0"
        />
        <button
          type="button"
          onClick={increment}
          disabled={disabled || value >= max}
          className="h-full px-3 flex items-center justify-center text-slate-500 hover:bg-slate-100 active:bg-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <HiPlus className="w-4 h-4" />
        </button>
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
