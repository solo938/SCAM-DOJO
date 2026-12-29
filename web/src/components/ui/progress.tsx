type ProgressProps = {
  value: number;
  label: string;
};

export function Progress({ value, label }: ProgressProps) {
  const safeValue = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 w-full overflow-hidden rounded-full bg-white/10"
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-emerald-600 to-emerald-400 transition-[width] duration-500"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
