import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  GraduationCap,
  ShieldCheck,
  Target,
} from "lucide-react";
import BadgeIcon from "@/components/BadgeIcon";

import {
  assessZone,
  getCurriculum,
  getZone,
  type AssessmentResult,
  type Language,
  type Zone,
} from "@/features/dojo/api";

function localized(value: Record<string, string> | string, language: Language) {
  if (typeof value === "string") return value;
  return value[language] ?? value["en-IN"] ?? Object.values(value)[0] ?? "";
}

export default function UltimateTrack({
  language = "en-IN",
  onPassed,
}: {
  language?: Language;
  onPassed?: (result: AssessmentResult) => void;
}) {
  const [zones, setZones] = useState<Zone[]>([]);
  const [zone, setZone] = useState<Zone | null>(null);
  const [selected, setSelected] = useState(0);
  const [simulation, setSimulation] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCurriculum(language)
      .then((data) => {
        if (!active) return;
        setZones(data.zones);
        if (data.zones.length) setSelected(data.zones[0].id);
      })
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [language]);

  useEffect(() => {
    if (!selected) return;

    let active = true;
    setZone(null);
    setResult(null);
    setSimulation("");
    setAnswers({});
    setError("");

    getZone(selected, language)
      .then((data) => active && setZone(data.zone))
      .catch((e: Error) => active && setError(e.message));

    return () => {
      active = false;
    };
  }, [selected, language]);

  async function submitAssessment() {
    if (!zone || !simulation || zone.quiz.some((q) => !answers[q.id])) {
      setError("Complete the simulation and every quiz question first.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const assessment = await assessZone({
        zone_id: zone.id,
        simulation_choice: simulation,
        quiz: answers,
      });

      setResult(assessment);
      if (assessment.passed) onPassed?.(assessment);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl p-6" role="status">
        <div className="flex items-center gap-3 text-slate-300">
          <GraduationCap className="size-5 text-emerald-400" />
          Loading your learning track…
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-6 text-white">
      {/* Page header */}
      <header className="glass-strong relative overflow-hidden rounded-2xl p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-emerald-400/[0.08] blur-3xl"
        />

        <div className="relative">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="size-4" />
            YOUR DEFENCE TRAINING
          </div>

          <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Become scam-resistant.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Learn, practise and prove your ability to detect scams across 10
            real-world training zones.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-400">
            <span className="inline-flex items-center gap-2">
              <BookOpen className="size-4 text-emerald-400" />
              Structured lessons
            </span>
            <span className="inline-flex items-center gap-2">
              <Target className="size-4 text-emerald-400" />
              Interactive challenges
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-400" />
              Verified assessments
            </span>
          </div>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Zone selector */}
      <section aria-labelledby="zones-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Learning journey
            </p>
            <h2 id="zones-heading" className="mt-1 text-xl font-bold">
              Choose your training zone
            </h2>
          </div>
          <span className="text-sm text-slate-400">
            {zones.length} training zones
          </span>
        </div>

        {zones.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-sm text-slate-400">
            No training zones are currently available.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {zones.map((item, index) => {
              const active = selected === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item.id)}
                  aria-pressed={active}
                  className={`group flex min-h-32 items-start gap-3 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    active
                      ? "border-emerald-400/60 bg-emerald-400/[0.09] shadow-[0_0_24px_-12px_rgba(52,211,153,0.4)]"
                      : "border-white/[0.08] bg-white/[0.025] hover:border-emerald-400/30 hover:bg-white/[0.05]"
                  }`}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-2xl">
                    <BadgeIcon name={item.icon} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Zone {String(item.id).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block text-sm font-semibold leading-snug text-white">
                      {localized(item.title, language)}
                    </span>
                    <span className="mt-2 block text-xs font-medium text-emerald-400">
                      {item.xp} XP
                    </span>
                  </span>

                  {active && (
                    <CheckCircle2
                      className="size-4 shrink-0 text-emerald-400"
                      aria-label="Selected"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Selected zone content */}
      {!zone ? (
        <div className="glass rounded-2xl p-6 text-sm text-slate-400" role="status">
          Loading selected zone…
        </div>
      ) : (
        <div className="space-y-6">
          {/* Zone introduction */}
          <section className="glass-strong rounded-2xl p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="size-4" />
                ZONE {zone.id} · {zone.level}
              </span>
              <span className="text-sm font-semibold text-emerald-300">
                {zone.xp} XP available
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {localized(zone.title, language)}
            </h2>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {localized(zone.summary, language)}
            </p>
          </section>

          {/* Lessons */}
          <section className="space-y-4" aria-labelledby="lessons-heading">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                <BookOpen className="size-5" />
              </div>
              <div>
                <h3 id="lessons-heading" className="text-lg font-bold">
                  Learn the tactics
                </h3>
                <p className="text-xs text-slate-400">
                  Understand how this scam works.
                </p>
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {zone.lessons.map((lesson, index) => (
                <article
                  key={lesson.id}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-xs font-bold text-emerald-300">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-semibold leading-snug">
                        {localized(lesson.title, language)}
                      </h4>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                        {localized(lesson.body, language)}
                      </p>

                      {lesson.example && (
                        <div className="mt-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-3">
                          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                            Example
                          </p>
                          <p className="text-sm leading-relaxed text-slate-200">
                            {lesson.example}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Warning signs */}
          <section className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.045] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="font-bold">Red flags to recognise</h3>
                <p className="text-xs text-slate-400">
                  Warning signs worth remembering.
                </p>
              </div>
            </div>

            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {zone.warning_signs.map((sign, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-xl bg-black/15 p-3 text-sm leading-relaxed text-slate-200"
                >
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Interactive simulation */}
          <section className="space-y-4" aria-labelledby="simulation-heading">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                <Target className="size-5" />
              </div>
              <div>
                <h3 id="simulation-heading" className="text-lg font-bold">
                  Test your instincts
                </h3>
                <p className="text-xs text-slate-400">
                  Choose how you would respond in this situation.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Incoming message
                </span>
                <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-slate-400">
                  Simulation
                </span>
              </div>

              <p className="mt-4 text-sm font-semibold text-emerald-300">
                {zone.simulation.sender}
              </p>
              <h4 className="mt-1 text-lg font-bold">
                {zone.simulation.title}
              </h4>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-white/[0.035] p-4 text-sm leading-relaxed text-slate-200">
                {zone.simulation.body}
              </p>
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-slate-200">
                What would you do?
              </legend>

              {zone.simulation.choices.map((choice, index) => {
                const active = simulation === choice.id;

                return (
                  <label
                    key={choice.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed transition-colors focus-within:ring-2 focus-within:ring-emerald-400 ${
                      active
                        ? "border-emerald-400/60 bg-emerald-400/[0.08] text-white"
                        : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`simulation-${zone.id}`}
                      value={choice.id}
                      checked={active}
                      onChange={() => {
                        setSimulation(choice.id);
                        setResult(null);
                      }}
                      className="mt-1 size-4 shrink-0 accent-emerald-400"
                    />
                    <span>
                      <span className="mb-1 block text-xs font-semibold text-slate-500">
                        OPTION {index + 1}
                      </span>
                      {choice.label}
                    </span>
                  </label>
                );
              })}
            </fieldset>
          </section>

          {/* Knowledge check */}
          <section className="space-y-4" aria-labelledby="knowledge-heading">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                <CircleHelp className="size-5" />
              </div>
              <div>
                <h3 id="knowledge-heading" className="text-lg font-bold">
                  Knowledge check
                </h3>
                <p className="text-xs text-slate-400">
                  Answer every question to complete your assessment.
                </p>
              </div>
            </div>

            {zone.quiz.map((question, index) => (
              <fieldset
                key={question.id}
                className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
              >
                <legend className="sr-only">
                  Question {index + 1}
                </legend>

                <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold text-emerald-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="pt-1 font-semibold leading-relaxed">
                    {question.question}
                  </p>
                </div>

                <div className="space-y-2 pl-0 sm:pl-11">
                  {question.options.map((option) => {
                    const active = answers[question.id] === option.id;

                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm leading-relaxed transition-colors focus-within:ring-2 focus-within:ring-emerald-400 ${
                          active
                            ? "border-emerald-400/50 bg-emerald-400/[0.07] text-white"
                            : "border-white/[0.06] text-slate-300 hover:bg-white/[0.035]"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={option.id}
                          checked={active}
                          onChange={() => {
                            setAnswers((old) => ({
                              ...old,
                              [question.id]: option.id,
                            }));
                            setResult(null);
                          }}
                          className="mt-0.5 size-4 shrink-0 accent-emerald-400"
                        />
                        <span>{option.text}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </section>

          {/* Assessment action */}
          <section className="glass-strong space-y-4 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">Ready to submit?</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Complete the simulation and all quiz questions first.
                </p>
              </div>
              <span className="rounded-lg bg-emerald-400/10 px-3 py-2 text-sm font-semibold text-emerald-300">
                {Object.keys(answers).filter((id) =>
                  zone.quiz.some((q) => q.id === id && answers[id]),
                ).length}{" "}
                / {zone.quiz.length} answered
              </span>
            </div>

            <button
              type="button"
              onClick={() => void submitAssessment()}
              disabled={busy}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-bold text-slate-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Evaluating your answers…" : "Submit zone assessment"}
              {!busy && <ArrowRight className="size-5" />}
            </button>
          </section>

          {/* Server assessment result */}
          {result && (
            <section
              aria-live="polite"
              className={`space-y-4 rounded-2xl border p-5 sm:p-6 ${
                result.passed
                  ? "border-emerald-400/30 bg-emerald-400/[0.055]"
                  : "border-amber-400/25 bg-amber-400/[0.045]"
              }`}
            >
              <div className="flex items-center gap-3">
                {result.passed ? (
                  <CheckCircle2 className="size-8 text-emerald-400" />
                ) : (
                  <Target className="size-8 text-amber-300" />
                )}
                <div>
                  <h3 className="text-xl font-bold">
                    {result.passed ? "Zone passed!" : "Keep practising"}
                  </h3>
                  <p className="text-sm text-slate-400">
                    Your assessment results
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <p className="text-3xl font-bold tabular-nums text-emerald-300">
                  {result.score}%
                </p>
                <p className="pb-1 text-sm font-semibold text-slate-300">
                  {result.xp_earned} XP earned
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-200">
                {result.verdict}
              </p>

              {result.mistake_explanation && (
                <div className="rounded-xl bg-amber-400/[0.07] p-4 text-sm leading-relaxed text-amber-200">
                  <p className="mb-1 font-semibold">What to improve</p>
                  {result.mistake_explanation}
                </div>
              )}

              {result.safer_alternative && (
                <div className="rounded-xl bg-white/[0.035] p-4 text-sm leading-relaxed text-slate-200">
                  <p className="mb-1 font-semibold text-emerald-300">
                    Safer alternative
                  </p>
                  {result.safer_alternative}
                </div>
              )}

              {result.quiz?.details.map((detail) => (
                <div
                  key={detail.id}
                  className="border-t border-white/10 pt-4 text-sm"
                >
                  <p className="font-medium text-slate-200">
                    {detail.question}
                  </p>
                  <p
                    className={`mt-2 leading-relaxed ${
                      detail.correct ? "text-emerald-300" : "text-red-300"
                    }`}
                  >
                    {detail.correct ? "Correct" : "Incorrect"} ·{" "}
                    {detail.explanation}
                  </p>
                </div>
              ))}

              {result.passed && (
                <div className="flex items-start gap-2 border-t border-emerald-400/20 pt-4 text-sm text-emerald-300">
                  <ShieldCheck className="mt-0.5 size-5 shrink-0" />
                  Your server-issued zone completion token has been received.
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </section>
  );
}
