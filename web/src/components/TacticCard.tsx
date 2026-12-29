import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Lightbulb, MessageSquareQuote, ShieldAlert } from "lucide-react";
import type { Mistake } from "@/types";

export default function TacticCard({ mistake }: { mistake: Mistake }) {
  const rows = [
    {
      title: "You said",
      text: mistake.said,
      icon: MessageSquareQuote,
    },
    {
      title: "The trick",
      text: mistake.tactic_explanation,
      icon: ShieldAlert,
    },
    {
      title: "Why it works on people",
      text: mistake.psychology,
      icon: Lightbulb,
    },
    {
      title: "Say this instead",
      text: mistake.better_reply,
      icon: MessageSquareQuote,
    },
  ];

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="warning">Reply {mistake.turn}</Badge>
        <span className="text-sm font-semibold text-slate-100">
          {mistake.tactic_name}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map(({ title, text, icon: Icon }) => (
          <div key={title} className="min-w-0 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {title}
            </div>
            <p className="break-words text-sm leading-relaxed text-slate-200">
              {text}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
