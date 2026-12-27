import { cn } from "@/lib/utils";

export function Tabs<T extends string>({ tabs, value, onChange }: {
  tabs: readonly T[]; value: T; onChange: (tab: T) => void;
}) {
  return (
    <div role="tablist" className="glass flex gap-1 overflow-x-auto rounded-xl p-1">
      {tabs.map((tab) => (
        <button key={tab} role="tab" aria-selected={tab === value} onClick={() => onChange(tab)}
          className={cn("flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-sm",
            tab === value ? "bg-red-600/80 text-white" : "text-zinc-400 hover:text-white")}>
          {tab}
        </button>
      ))}
    </div>
  );
}
