import { PhoneCall } from "lucide-react";
import QuizCard from "@/components/QuizCard";
import SkillRadar from "@/components/SkillRadar";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { dailyIndex } from "@/data/learn";
import { extremes, learningPath, skillProfile, SKILLS } from "@/lib/profile";
import type { Attempt, Catalog } from "@/types";

export default function Dashboard({ catalog, attempts, onPractise }: {
  catalog: Catalog; attempts: Attempt[]; onPractise: (scenario: string, level: number) => void;
}) {
  const skills = skillProfile(attempts);
  const { weakest, strongest } = extremes(skills);
  const next = learningPath(attempts, catalog).steps[0];
  const average = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length) : null;
  const last = attempts[attempts.length - 1];
  const gap = last ? last.confidence * 20 - last.score : null;
  const stats = [
    ["Practice calls", attempts.length],
    ["Average score", average ?? "–"],
    ["Strongest", strongest?.name ?? "–"],
    ["Needs work", weakest?.name ?? "–"],
  ];

  return (
    <>
      <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h1 className="text-2xl font-semibold text-white md:text-3xl">
            Train your instincts. Protect your future.
          </h1>
          <CardDescription className="mt-1">
            {next ? `Next: ${next.scenario.title}, ${catalog.levels[next.level - 1].name}` : ""}
          </CardDescription>
        </div>
        {next && (
          <Button size="lg" onClick={() => onPractise(next.scenario.id, next.level)}>
            <PhoneCall /> Start training
          </Button>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([title, value]) => (
          <Card key={title}>
            <CardDescription>{title}</CardDescription>
            <p className={`mt-1 font-semibold text-white ${typeof value === "number" ? "text-3xl" : "text-base"}`}>
              {value}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <CardTitle>Scam-resistance profile</CardTitle>
          <SkillRadar skills={skills} />
          {SKILLS.map((s) => (
            <div key={s.id}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{s.name}</span>
                <span className="text-zinc-400">{skills[s.id] ?? "Not tested"}</span>
              </div>
              <Progress value={skills[s.id] ?? 0} label={s.name} />
            </div>
          ))}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardTitle>Score trend</CardTitle>
            {attempts.length === 0 ? (
              <CardDescription className="mt-2">Finish a call to see your progress.</CardDescription>
            ) : (
              <div className="mt-3 flex h-32 items-end gap-1.5">
                {attempts.slice(-12).map((a) => (
                  <div key={a.at} title={`${a.score}/100`}
                    className="max-w-8 flex-1 rounded-t bg-linear-to-t from-red-950 to-rose-500"
                    style={{ height: `${Math.max(4, a.score)}%` }}>
                    <span className="sr-only">{a.score}</span>
                  </div>
                ))}
              </div>
            )}
            {gap !== null && (
              <CardDescription className="mt-3">
                Last call: you felt {last.confidence}/5 confident and scored {last.score}.{" "}
                {gap > 20 ? "You were more confident than your replies showed."
                  : gap < -20 ? "You did better than you expected." : "Your confidence matched."}
              </CardDescription>
            )}
          </Card>
          <QuizCard index={dailyIndex()} title="Daily challenge" />
        </div>
      </div>
    </>
  );
}
