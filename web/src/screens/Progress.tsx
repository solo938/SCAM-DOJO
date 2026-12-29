import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Lock,
  Medal,
  Printer,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

import { badges, learningPath, skillProfile, SKILLS } from "@/lib/profile";
import { cn } from "@/lib/utils";

import type { Attempt, Catalog } from "@/types";

export default function Progress({
  catalog,
  attempts,
  language,
  onPractise,
  onReset,
}: {
  catalog: Catalog;
  attempts: Attempt[];
  language: string;
  onPractise: (scenario: string, level: number) => void;
  onReset: () => void;
}) {
  const [note, setNote] = useState("");

  const path = learningPath(attempts, catalog);
  const skills = skillProfile(attempts);
  const earnedBadges = badges(attempts).filter((badge) => badge.earned);

  const averageScore = attempts.length
    ? Math.round(
        attempts.reduce((total, attempt) => total + attempt.score, 0) /
          attempts.length,
      )
    : 0;

  const latestAttempts = attempts.slice(-8).reverse();

  async function share(text: string, url: string) {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Scam Dojo", text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setNote("Copied. Paste it into a message.");
      }
    } catch {
      setNote("Nothing was shared.");
    }
  }

  const challenge = (scenario: string, level: number) =>
    `${location.origin}/?scenario=${encodeURIComponent(scenario)}&level=${level}&language=${encodeURIComponent(language)}`;

  const report = [
    `My Scam Dojo report: ${attempts.length} practice calls.`,
    `Average score: ${averageScore}/100`,
    `Achievements earned: ${earnedBadges.length}`,
    ...SKILLS.map(
      (skill) =>
        `${skill.name}: ${skills[skill.id] ?? "not tested"}`,
    ),
  ].join("\n");

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-rose-400">
          <Activity className="h-4 w-4" />
          YOUR LEARNING JOURNEY
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white">
          Your progress
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-zinc-400">
          Track your practice, build scam awareness, and see how your
          skills develop over time.
        </p>
      </header>

      <section
        aria-label="Progress summary"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Practice sessions</span>
            <Activity className="h-5 w-5 text-rose-400" />
          </div>
          <p className="text-3xl font-bold text-white">{attempts.length}</p>
          <p className="text-xs text-zinc-500">Total completed attempts</p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Average score</span>
            <Target className="h-5 w-5 text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            {attempts.length ? `${averageScore}%` : "—"}
          </p>
          <p className="text-xs text-zinc-500">Across your practice sessions</p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Achievements</span>
            <Trophy className="h-5 w-5 text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            {earnedBadges.length}
            <span className="ml-1 text-base font-medium text-zinc-500">
              / {badges(attempts).length}
            </span>
          </p>
          <p className="text-xs text-zinc-500">Badges unlocked</p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Skills tracked</span>
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            {SKILLS.filter((skill) => skills[skill.id] !== undefined).length}
            <span className="ml-1 text-base font-medium text-zinc-500">
              / {SKILLS.length}
            </span>
          </p>
          <p className="text-xs text-zinc-500">Skills with recorded results</p>
        </Card>
      </section>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-rose-400" />
              <CardTitle>Recommended learning path</CardTitle>
            </div>
            <CardDescription>
              Your next practice steps, based on:{" "}
              <span className="font-medium text-zinc-200">
                {path.skill.name}
              </span>
            </CardDescription>
          </div>
          <Badge>Personalised practice</Badge>
        </div>

        {path.steps.length > 0 ? (
          <div className="space-y-3">
            {path.steps.map((step, index) => (
              <div
                key={step.scenario.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3 sm:p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-sm font-semibold text-rose-300">
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">
                    {step.scenario.title}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {catalog.levels[step.level - 1]?.name ?? `Level ${step.level}`}
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => onPractise(step.scenario.id, step.level)}
                >
                  Practise
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">
            <Target className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-3 font-medium text-white">
              No practice steps available
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Explore the training scenarios to get started.
            </p>
          </div>
        )}
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Your achievements
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Milestones earned through practice.
            </p>
          </div>
          <Badge>
            {earnedBadges.length} earned
          </Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {badges(attempts).map((badge) => (
            <Card
              key={badge.name}
              className={cn(
                "flex min-h-36 flex-col items-center justify-center gap-2 text-center",
                !badge.earned && "opacity-65",
              )}
            >
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-full",
                  badge.earned
                    ? "bg-amber-400/10 text-amber-400"
                    : "bg-zinc-800 text-zinc-500",
                )}
              >
                {badge.earned ? (
                  <Medal className="h-6 w-6" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>

              <p className="text-sm font-semibold text-white">
                {badge.name}
              </p>

              <p className="text-xs text-zinc-400">
                {badge.earned ? "Achievement unlocked" : badge.how}
              </p>

              {badge.earned && (
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Earned
                </span>
              )}
            </Card>
          ))}
        </div>
      </section>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Share2 className="h-5 w-5 text-rose-400" />
          <CardTitle>Family safety challenge</CardTitle>
        </div>

        <CardDescription>
          Share a practice scenario with someone you care about.
          They can try it on their own device, and their results stay
          separate from yours.
        </CardDescription>

        {catalog.scenarios.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {catalog.scenarios.map((scenario) => (
              <Button
                key={scenario.id}
                variant="glass"
                className="min-h-11 justify-between text-left"
                onClick={() =>
                  share(
                    `Can you beat this practice scam: ${scenario.title}?`,
                    challenge(scenario.id, 1),
                  )
                }
              >
                <span className="truncate">{scenario.title}</span>
                <Share2 className="ml-2 h-4 w-4 shrink-0" />
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-400">
            No scenarios are available to share right now.
          </p>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-rose-400" />
          <CardTitle>Practice history</CardTitle>
        </div>

        <CardDescription>
          Your eight most recent practice attempts on this device.
        </CardDescription>

        {latestAttempts.length > 0 ? (
          <div className="divide-y divide-white/10">
            {latestAttempts.map((attempt) => {
              const scenario = catalog.scenarios.find(
                (item) => item.id === attempt.scenario,
              );

              return (
                <div
                  key={attempt.at}
                  className="flex flex-wrap items-center gap-3 py-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5">
                    <Clock3 className="h-4 w-4 text-zinc-400" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {scenario?.title ?? "Practice scenario"}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {new Date(attempt.at).toLocaleDateString()}
                    </p>
                  </div>

                  <Badge
                    className={cn(
                      attempt.score >= 70
                        ? "border-emerald-500/30 text-emerald-400"
                        : "border-amber-500/30 text-amber-400",
                    )}
                  >
                    {attempt.score}/100
                  </Badge>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">
            <Activity className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-3 font-medium text-white">
              Your history starts here
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Complete a practice session to see your results.
            </p>
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <Printer className="h-5 w-5 text-rose-400" />
            <CardTitle>Report and data</CardTitle>
          </div>
          <CardDescription>
            Share or print a summary of your learning progress.
          </CardDescription>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-zinc-300">
            {report}
          </pre>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => share(report, location.origin)}>
            <Share2 className="mr-2 h-4 w-4" />
            Share report
          </Button>

          <Button variant="glass" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print or save PDF
          </Button>

          <Button
            variant="ghost"
            onClick={() =>
              window.confirm(
                "Delete all progress stored on this device? This cannot be undone.",
              ) && onReset()
            }
          >
            Delete my data
          </Button>
        </div>

        {note && (
          <p className="text-sm text-zinc-300" role="status" aria-live="polite">
            {note}
          </p>
        )}
      </Card>
    </div>
  );
}
