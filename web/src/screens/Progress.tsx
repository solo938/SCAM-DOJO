import { Lock, Printer, Share2, Trophy } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { badges, learningPath, skillProfile, SKILLS } from "@/lib/profile";
import { cn } from "@/lib/utils";
import type { Attempt, Catalog } from "@/types";

export default function Progress({ catalog, attempts, language, onPractise, onReset }: {
  catalog: Catalog; attempts: Attempt[]; language: string;
  onPractise: (scenario: string, level: number) => void; onReset: () => void;
}) {
  const [note, setNote] = useState("");
  const path = learningPath(attempts, catalog);
  const skills = skillProfile(attempts);

  async function share(text: string, url: string) {
    try {
      if (navigator.share) await navigator.share({ title: "Scam Dojo", text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setNote("Copied. Paste it into a message.");
      }
    } catch {
      setNote("Nothing was shared.");
    }
  }

  const challenge = (scenario: string, level: number) =>
    `${location.origin}/?scenario=${scenario}&level=${level}&language=${language}`;
  const report = [
    `My Scam Dojo report: ${attempts.length} practice calls.`,
    ...SKILLS.map((s) => `${s.name}: ${skills[s.id] ?? "not tested"}`),
  ].join("\n");

  return (
    <>
      <h1 className="text-2xl font-semibold text-white">Your progress</h1>

      <Card className="space-y-3">
        <CardTitle>Learning path</CardTitle>
        <CardDescription>Built around: {path.skill.name}</CardDescription>
        {path.steps.map((step, i) => (
          <div key={step.scenario.id} className="flex flex-wrap items-center gap-3">
            <Badge>{i + 1}</Badge>
            <span className="flex-1 text-sm">
              {step.scenario.title} · {catalog.levels[step.level - 1].name}
            </span>
            <Button size="sm" onClick={() => onPractise(step.scenario.id, step.level)}>Practise</Button>
          </div>
        ))}
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {badges(attempts).map((b) => (
          <Card key={b.name} className={cn("text-center", !b.earned && "opacity-50")}>
            {b.earned ? <Trophy className="mx-auto text-rose-400" /> : <Lock className="mx-auto" />}
            <p className="mt-2 text-sm font-medium text-white">{b.name}</p>
            <p className="text-xs text-zinc-400">{b.earned ? "Earned" : b.how}</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-3">
        <CardTitle>Family safety challenge</CardTitle>
        <CardDescription>
          Send a relative the same scam to practise. Their results stay on their own phone.
        </CardDescription>
        <div className="grid gap-2 sm:grid-cols-2">
          {catalog.scenarios.map((s) => (
            <Button key={s.id} variant="glass" className="justify-start"
              onClick={() => share(`Can you beat this practice scam: ${s.title}?`, challenge(s.id, 1))}>
              <Share2 /> {s.title}
            </Button>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Report and history</CardTitle>
        <pre className="font-sans text-sm whitespace-pre-wrap">{report}</pre>
        <ul className="text-sm text-zinc-400">
          {attempts.slice(-8).reverse().map((a) => (
            <li key={a.at}>
              {new Date(a.at).toLocaleDateString()} ·{" "}
              {catalog.scenarios.find((s) => s.id === a.scenario)?.title} · {a.score}/100
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => share(report, location.origin)}><Share2 /> Share report</Button>
          <Button variant="glass" onClick={() => window.print()}><Printer /> Print or save PDF</Button>
          <Button variant="ghost" onClick={() => window.confirm("Delete all progress on this device?") && onReset()}>
            Delete my data
          </Button>
        </div>
        {note && <p className="text-sm" role="status">{note}</p>}
      </Card>
    </>
  );
}
