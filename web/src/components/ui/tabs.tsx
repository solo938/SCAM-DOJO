import { cn } from "@/lib/utils";

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: readonly T[];
  value: T;
  onChange: (tab: T) => void;
}) {
  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    onChange(tabs[nextIndex]);
    document.getElementById(`dojo-tab-${nextIndex}`)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Content sections"
      className="glass flex gap-1 overflow-x-auto rounded-xl p-1"
    >
      {tabs.map((tab, index) => {
        const active = tab === value;

        return (
          <button
            key={tab}
            id={`dojo-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "min-h-11 flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400",
              active
                ? "bg-emerald-500/20 text-emerald-200"
                : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
            )}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
