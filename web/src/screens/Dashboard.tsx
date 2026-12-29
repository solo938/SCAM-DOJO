import {
  Activity,
  ArrowRight,
  Award,
  PhoneCall,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";

import QuizCard from "@/components/QuizCard";
import SkillRadar from "@/components/SkillRadar";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { dailyIndex } from "@/data/learn";
import { extremes, learningPath, skillProfile, SKILLS } from "@/lib/profile";
import type { Attempt, Catalog } from "@/types";

export default function Dashboard({
  catalog,
  attempts,
  onPractise,
}: {
  catalog: Catalog;
  attempts: Attempt[];
  onPractise: (scenario: string, level: number) => void;
}) {
  const skills = skillProfile(attempts);
  const { weakest, strongest } = extremes(skills);
  const next = learningPath(attempts, catalog).steps[0];

  const average = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
    : null;

  const last = attempts[attempts.length - 1];
  const gap = last ? last.confidence * 20 - last.score : null;

  const stats = [
    {
      title: "Practice calls",
      value: attempts.length.toString(),
      detail: attempts.length ? "Total completed sessions" : "Your journey starts here",
      icon: PhoneCall,
    },
    {
      title: "Average score",
      value: average === null ? "—" : `${average}%`,
      detail: average === null ? "No scores yet" : "Across completed sessions",
      icon: TrendingUp,
    },
    {
      title: "Strongest skill",
      value: strongest?.name ?? "—",
      detail: strongest ? "Your current strength" : "Complete a practice call",
      icon: Award,
    },
    {
      title: "Needs attention",
      value: weakest?.name ?? "—",
      detail: weakest ? "An opportunity to improve" : "Skills appear as you train",
      icon: Target,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome and next action */}
      <section className="glass-strong relative overflow-hidden rounded-2xl p-5 sm:p-7 lg:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-emerald-400/10 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="size-4" aria-hidden="true" />
              YOUR PERSONAL SCAM-RESISTANCE TRAINING
            </div>

            <h1 className="max-w-xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Train your instincts.
              <span className="block text-emerald-400">
                Protect your future.
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Learn to recognise manipulation, challenge suspicious requests
              and make safer decisions in everyday situations.
            </p>

            {next && (
              <p className="mt-5 text-sm text-slate-400">
                Recommended next:{" "}
                <span className="font-semibold text-white">
                  {next.scenario.title}
                </span>
                {" · "}
                {catalog.levels[next.level - 1]?.name ?? `Level ${next.level}`}
              </p>
            )}
          </div>

          {next && (
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Button
                size="lg"
                onClick={() => onPractise(next.scenario.id, next.level)}
                className="min-h-12 gap-2"
              >
                <PhoneCall className="size-5" aria-hidden="true" />
                Start training
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <p className="text-center text-xs text-slate-400">
                Your next recommended exercise
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Overview statistics */}
      <section aria-label="Training overview">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Your overview</h2>
          <span className="text-xs text-slate-500">Based on your practice history</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ title, value, detail, icon: Icon }) => (
            <Card
              key={title}
              className="min-w-0 border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-emerald-400/20"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardDescription>{title}</CardDescription>
                  <p className="mt-2 truncate text-2xl font-bold tracking-tight text-white">
                    {value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{detail}</p>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Skills and performance */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="min-w-0 space-y-5 p-5 xl:col-span-7">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-400" aria-hidden="true" />
              <CardTitle>Scam-resistance profile</CardTitle>
            </div>
            <CardDescription className="mt-1">
              Understand your strengths and identify skills to improve.
            </CardDescription>
          </div>

          <div className="mx-auto w-full max-w-md">
            <SkillRadar skills={skills} />
          </div>

          <div className="space-y-4">
            {SKILLS.map((skill) => {
              const score = skills[skill.id];

              return (
                <div key={skill.id}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-200">{skill.name}</span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-400">
                      {score == null ? "Not tested" : `${score}%`}
                    </span>
                  </div>
                  <Progress
                    value={score ?? 0}
                    label={`${skill.name} proficiency`}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-4 xl:col-span-5">
          {/* Performance trend */}
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="size-5 text-emerald-400" aria-hidden="true" />
                  <CardTitle>Performance trend</CardTitle>
                </div>
                <CardDescription className="mt-1">
                  Your most recent practice scores
                </CardDescription>
              </div>
              {average !== null && (
                <span className="rounded-lg bg-emerald-400/10 px-2.5 py-1 text-sm font-semibold text-emerald-300">
                  {average}% avg.
                </span>
              )}
            </div>

            {attempts.length === 0 ? (
              <div className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-5 text-center">
                <TrendingUp className="mb-2 size-7 text-slate-500" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-300">
                  Your progress starts here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Complete a practice call to see your score trend.
                </p>
              </div>
            ) : (
              <div
                role="img"
                aria-label={`Last ${Math.min(attempts.length, 12)} practice scores: ${attempts.slice(-12).map((a) => a.score).join(", ")}`}
                className="flex h-36 items-end gap-2 rounded-xl border border-white/[0.06] bg-black/10 px-3 pb-3 pt-4"
              >
                {attempts.slice(-12).map((attempt, index) => (
                  <div
                    key={attempt.at}
                    className="group relative flex h-full min-w-0 flex-1 items-end"
                    title={`Practice ${index + 1}: ${attempt.score}/100`}
                  >
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-emerald-700 to-emerald-400 transition-opacity group-hover:opacity-75"
                      style={{ height: `${Math.max(4, Math.min(100, attempt.score))}%` }}
                    />
                  </div>
                ))}
              </div>
            )}

            {gap !== null && last && (
              <div className="rounded-xl bg-white/[0.035] p-3">
                <p className="text-xs font-semibold text-slate-300">
                  Confidence check
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  You felt {last.confidence}/5 confident and scored {last.score}/100.{" "}
                  {gap > 20
                    ? "Your confidence was higher than your performance."
                    : gap < -20
                      ? "You performed better than you expected."
                      : "Your confidence and performance were closely aligned."}
                </p>
              </div>
            )}
          </Card>

          {/* Daily challenge */}
          <Card className="space-y-3 p-5">
            <div className="flex items-center gap-2">
              <Target className="size-5 text-emerald-400" aria-hidden="true" />
              <CardTitle>Daily challenge</CardTitle>
            </div>
            <CardDescription>
              Take a moment to test your scam-awareness instincts.
            </CardDescription>
            <QuizCard index={dailyIndex()} title="Daily challenge" />
          </Card>
        </div>
      </section>
    </div>
  );
}
