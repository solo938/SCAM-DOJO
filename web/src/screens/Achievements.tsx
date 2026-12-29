import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Lock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";

import { getAchievements } from "@/features/dojo/api";
import BadgeIcon from "@/components/BadgeIcon";
import type { PageId } from "@/components/AppShell";

type Achievement = Record<string, unknown>;

function getText(item: Achievement, keys: string[], fallback: string) {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return fallback;
}

function isEarned(item: Achievement) {
  return (
    item.earned === true ||
    item.unlocked === true ||
    item.completed === true ||
    item.status === "earned" ||
    item.status === "unlocked"
  );
}

function AchievementCard({
  item,
  index,
  onNavigate,
}: {
  item: Achievement;
  index: number;
  onNavigate: (page: PageId) => void;
}) {
  const earned = isEarned(item);
  const title = getText(
    item,
    ["title", "name", "label"],
    `Achievement ${index + 1}`,
  );
  const description = getText(
    item,
    ["description", "details", "summary"],
    "Keep training to discover this achievement.",
  );
  const icon = getText(item, ["icon", "emoji"], earned ? "🏆" : "🔒");

  return (
    <article
      className={`group flex h-full flex-col rounded-2xl border p-5 transition-colors ${
        earned
          ? "border-emerald-400/20 bg-emerald-400/[0.04] hover:border-emerald-400/40"
          : "border-white/10 bg-white/[0.025] hover:border-white/20"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${
            earned
              ? "bg-emerald-400/10"
              : "bg-white/[0.05] grayscale"
          }`}
          aria-hidden="true"
        >
          <BadgeIcon name={icon} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold leading-6 text-white">{title}</h3>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                earned
                  ? "bg-emerald-400/10 text-emerald-300"
                  : "bg-white/[0.06] text-zinc-400"
              }`}
            >
              {earned ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              {earned ? "Earned" : "Locked"}
            </span>
          </div>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-auto pt-5">
        {!earned && (
          <button
            type="button"
            onClick={() => {
              const kind = (item.rule as { kind?: string } | undefined)?.kind;
              onNavigate(
                kind === "analyzer_count" ? "document-analyzer"
                : kind === "sensei_count" ? "sensei"
                : kind?.includes("call") || kind === "any_perfect" ? "train"
                : "ultimate-track",
              );
            }}
            className="mb-4 w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Start challenge
          </button>
        )}
        <div
          className={`h-px w-full ${
            earned ? "bg-emerald-400/15" : "bg-white/[0.06]"
          }`}
        />
        <p
          className={`mt-3 flex items-center gap-2 text-xs font-medium ${
            earned ? "text-emerald-300" : "text-zinc-500"
          }`}
        >
          {earned ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />
              Milestone unlocked
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Keep progressing to unlock
            </>
          )}
        </p>
      </div>
    </article>
  );
}

export default function Achievements({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [data, setData] = useState<{
    achievements: Achievement[];
    required: Achievement[];
    legacy: Achievement[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");

    try {
      const response = await getAchievements();
      setData({
        achievements: Array.isArray(response.achievements)
          ? (response.achievements as Achievement[])
          : [],
        required: Array.isArray(response.required)
          ? (response.required as Achievement[])
          : [],
        legacy: Array.isArray(response.legacy)
          ? (response.legacy as Achievement[])
          : [],
      });
    } catch (e) {
      setError((e as Error).message || "Could not load achievements.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const items = data?.achievements ?? [];
  const earnedCount = items.filter(isEarned).length;
  const lockedCount = items.length - earnedCount;
  const progress = items.length
    ? (earnedCount / items.length) * 100
    : 0;

  return (
    <section className="mx-auto max-w-6xl space-y-7 pb-10 text-white">
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
          <Trophy className="h-3.5 w-3.5" />
          YOUR MILESTONES
        </div>

        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Achievements
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400 sm:text-base">
            Every milestone represents progress in building your scam
            resistance. Keep learning, practising, and recognising the
            warning signs.
          </p>
        </div>
      </header>

      {loading ? (
        <div
          className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03]"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-7 w-7 animate-spin text-emerald-300" />
          <p className="text-sm text-zinc-400">
            Loading your achievements…
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="font-semibold">Couldn't load achievements</h2>
              <p role="alert" className="mt-1 text-sm leading-6 text-red-200">
                {error}
              </p>
              <button
                onClick={() => void load()}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold transition hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <RefreshCw className="h-4 w-4" />
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-400">
                  Your achievement progress
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums">
                  {earnedCount}
                  <span className="ml-2 text-base font-medium text-zinc-500">
                    of {items.length} earned
                  </span>
                </p>
              </div>

              <div className="flex gap-6">
                <div>
                  <p className="text-xs text-zinc-500">Unlocked</p>
                  <p className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">
                    {earnedCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Remaining</p>
                  <p className="mt-1 text-xl font-bold text-zinc-300 tabular-nums">
                    {lockedCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-400">
                  Completion
                </span>
                <span className="tabular-nums text-zinc-300">
                  {Math.round(progress)}%
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Achievement completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
              >
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Your collection</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {items.length
                  ? `${items.length} achievement${items.length === 1 ? "" : "s"} to discover`
                  : "Your milestones will appear here"}
              </p>
            </div>
            {items.length > 0 && (
              <span className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-400">
                {earnedCount} / {items.length} unlocked
              </span>
            )}
          </div>

          {items.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item, index) => (
                <AchievementCard
                  onNavigate={onNavigate}
                  key={String(item.id ?? item.slug ?? index)}
                  item={item}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-zinc-400">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-semibold">No achievements yet</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
                Complete training zones and practise identifying scams to
                start building your achievement collection.
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
