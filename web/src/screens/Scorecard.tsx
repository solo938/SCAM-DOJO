import { RotateCcw } from "lucide-react";
import { useState } from "react";
import Explain from "@/components/Explain";
import Replay from "@/components/Replay";
import TacticCard from "@/components/TacticCard";
import { Button } from "@/components/ui/button";
import { Card, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs } from "@/components/ui/tabs";
import { SKILLS } from "@/lib/profile";
import type { Scorecard as Result } from "@/types";

const TABS = ["Summary", "Replay", "Your reasoning"] as const;

export default function Scorecard({ card, sessionId, onRetry, onHome, busy }: {
  card: Result; sessionId: string; onRetry: () => void; onHome: () => void; busy: boolean;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Summary");
  return (
    <>
      <Card className="text-center">
        <p className="text-6xl font-semibold text-white">
          {card.score}<span className="text-xl text-zinc-500">/100</span>
        </p>
        <h1 className="mt-2 text-xl text-rose-200">{card.verdict}</h1>
        <CardDescription className="mx-auto mt-2 max-w-xl">{card.advice}</CardDescription>
      </Card>

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "Summary" && (
        <>
          <Card className="grid gap-3 sm:grid-cols-2">
            {SKILLS.map((s) => (
              <div key={s.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{s.name}</span>
                  <span className="text-zinc-400">{card.skills[s.id] ?? "Not tested"}</span>
                </div>
                <Progress value={card.skills[s.id] ?? 0} label={s.name} />
              </div>
            ))}
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            {card.mistakes.map((m) => <TacticCard key={m.turn} mistake={m} />)}
          </div>
        </>
      )}
      {tab === "Replay" && <Replay lines={card.replay} />}
      {/* Stays mounted so the feedback survives a tab switch. */}
      <div hidden={tab !== "Your reasoning"}><Explain sessionId={sessionId} /></div>

      <p className="text-xs text-zinc-500">
        If a real scam costs you money, call 1930 quickly or report it at cybercrime.gov.in.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={onRetry} disabled={busy}>
          <RotateCcw /> {busy ? "Calling…" : "Try again"}
        </Button>
        <Button variant="glass" onClick={onHome}>Go to dashboard</Button>
      </div>
    </>
  );
}
