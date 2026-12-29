import { Card, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReplayLine } from "@/types";

export default function Replay({ lines }: { lines: ReplayLine[] }) {
  return (
    <Card className="space-y-4">
      <CardDescription>
        Highlighted sentences show where Sarvam Prism detected a manipulation tactic.
      </CardDescription>

      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-sm border border-amber-400/50 bg-amber-400/20" />
          Detected manipulation
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-0.5 rounded bg-emerald-400" />
          Your response
        </span>
      </div>

      {lines.map((line, i) => (
        <div
          key={i}
          className={cn(
            "min-w-0 space-y-1",
            line.who === "you" &&
              "rounded-r-lg border-l-2 border-emerald-400/60 pl-3",
          )}
        >
          <p className="text-xs font-medium text-slate-400">
            {line.who === "caller" ? "AI caller" : `You${line.label ? ` · ${line.label}` : ""}`}
          </p>

          <p className="break-words text-sm leading-relaxed text-slate-200">
            {line.segments.map((segment, j) =>
              segment.tactic ? (
                <span key={j}>
                  <mark className="rounded border border-amber-400/30 bg-amber-400/15 px-1 py-0.5 text-amber-100">
                    {segment.text}
                  </mark>
                  <span className="mx-1 inline-block rounded bg-amber-400/10 px-1 py-0.5 align-middle text-[10px] font-semibold text-amber-200">
                    {segment.tactic_name}
                  </span>
                </span>
              ) : (
                <span key={j}>{segment.text} </span>
              ),
            )}
          </p>
        </div>
      ))}
    </Card>
  );
}
