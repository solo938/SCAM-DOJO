export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0}
      aria-valuemax={100} className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-linear-to-r from-red-800 to-rose-400 transition-[width] duration-700"
        style={{ width: `${value}%` }} />
    </div>
  );
}
