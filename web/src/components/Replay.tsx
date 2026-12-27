import { Card, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReplayLine } from "@/types";

export default function Replay({ lines }: { lines: ReplayLine[] }) {
  return (
    <Card className="space-y-4">
      <CardDescription>
        Highlighted sentences are where Sarvam Prism detected a manipulation tactic.
      </CardDescription>
      {lines.map((line, i) => (
        <div key={i} className={cn(line.who === "you" && "border-l-2 border-red-500/60 pl-3")}>
          <p className="text-xs text-zinc-500">
            {line.who === "caller" ? "AI caller" : `You · ${line.label ?? ""}`}
          </p>
          {line.segments.map((s, j) =>
            s.tactic ? (
              <span key={j}>
                <mark className="rounded bg-red-500/30 px-1 text-white">{s.text}</mark>
                <sup className="mr-1 text-[10px] text-rose-300">{s.tactic_name}</sup>{" "}
              </span>
            ) : (
              <span key={j}>{s.text} </span>
            ),
          )}
        </div>
      ))}
    </Card>
  );
}
