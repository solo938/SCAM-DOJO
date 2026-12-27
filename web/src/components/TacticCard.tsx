import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Mistake } from "@/types";

export default function TacticCard({ mistake }: { mistake: Mistake }) {
  const rows = [
    ["You said", mistake.said],
    ["The trick", mistake.tactic_explanation],
    ["Why it works on people", mistake.psychology],
    ["Say this instead", mistake.better_reply],
  ];
  return (
    <Card className="space-y-3">
      <Badge>Reply {mistake.turn}: {mistake.tactic_name}</Badge>
      {rows.map(([title, text]) => (
        <div key={title}>
          <p className="text-xs text-zinc-500">{title}</p>
          <p className="text-sm">{text}</p>
        </div>
      ))}
    </Card>
  );
}
