import { useState } from "react";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  Siren,
} from "lucide-react";

import QuizCard from "@/components/QuizCard";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";

import { LIBRARY, QUIZ, RESPONSE_STEPS } from "@/data/learn";

const TABS = ["Scam library", "What would you do?", "If it happens"] as const;

const TAB_DETAILS = [
  {
    label: "Scam library",
    description: "Recognise common scam tactics and warning signs.",
    icon: BookOpen,
  },
  {
    label: "What would you do?",
    description: "Test your judgement with realistic situations.",
    icon: GraduationCap,
  },
  {
    label: "If it happens",
    description: "Know what to do if you encounter a scam.",
    icon: ShieldCheck,
  },
];

export default function Learn() {
  const [tab, setTab] =
    useState<(typeof TABS)[number]>("Scam library");
  const [question, setQuestion] = useState(0);

  const currentTab = TAB_DETAILS[TABS.indexOf(tab)];

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-rose-400">
          <GraduationCap className="h-4 w-4" />
          SCAM AWARENESS CENTRE
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white">
          Learn to spot scams
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-zinc-400">
          Build practical scam awareness. Learn the warning signs,
          test your decisions, and understand how to respond safely.
        </p>
      </header>

      <section
        aria-label="Learning topics"
        className="grid gap-3 sm:grid-cols-3"
      >
        {TAB_DETAILS.map((item, index) => {
          const Icon = item.icon;
          const selected = tab === item.label;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setTab(TABS[index])}
              aria-pressed={selected}
              className={[
                "flex min-h-24 items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400",
                selected
                  ? "border-rose-500/40 bg-rose-500/10"
                  : "border-white/10 bg-white/[0.025] hover:bg-white/[0.06]",
              ].join(" ")}
            >
              <div
                className={[
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                  selected
                    ? "bg-rose-500/15 text-rose-300"
                    : "bg-white/5 text-zinc-400",
                ].join(" ")}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {item.label}
                </p>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      <div className="space-y-3">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />

        <div className="flex items-center gap-2">
          {currentTab && <currentTab.icon className="h-5 w-5 text-rose-400" />}
          <h2 className="text-xl font-semibold text-white">{tab}</h2>
        </div>

        {tab === "Scam library" && (
          <>
            <p className="text-sm text-zinc-400">
              Common scam patterns, the signs to watch for, and the safer
              response.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {LIBRARY.map((item, index) => (
                <Card key={item.title} className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300">
                        <ShieldAlert className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-zinc-500">
                          SCAM TYPE {String(index + 1).padStart(2, "0")}
                        </p>
                        <CardTitle>{item.title}</CardTitle>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-amber-300">
                      <Siren className="h-4 w-4" />
                      Warning signs
                    </p>
                    <ul className="space-y-2">
                      {item.signs.map((sign) => (
                        <li
                          key={sign}
                          className="flex items-start gap-2 text-sm leading-5 text-zinc-300"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          {sign}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg bg-white/[0.035] p-3">
                    <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-zinc-300">
                      <Lightbulb className="h-4 w-4 text-amber-300" />
                      Why it works
                    </p>
                    <CardDescription>{item.why}</CardDescription>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="mb-1 text-xs font-semibold text-emerald-300">
                        Safer response
                      </p>
                      <p className="text-sm leading-5 text-zinc-200">
                        {item.do}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {tab === "What would you do?" && (
          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-rose-300">
                <ClipboardList className="h-5 w-5" />
                <CardTitle>Decision practice</CardTitle>
              </div>
              <CardDescription>
                Read each situation carefully and choose how you would
                respond. Use the feedback to understand your decision.
              </CardDescription>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-400">
                  Question {question + 1} of {QUIZ.length}
                </span>
                <span className="text-xs text-zinc-500">
                  {QUIZ.length > 0
                    ? `${Math.round(((question + 1) / QUIZ.length) * 100)}% through`
                    : "No questions"}
                </span>
              </div>

              <div
                className="h-1.5 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Quiz question progress"
                aria-valuemin={0}
                aria-valuemax={QUIZ.length}
                aria-valuenow={question + 1}
              >
                <div
                  className="h-full rounded-full bg-rose-500 transition-all"
                  style={{
                    width: `${QUIZ.length ? ((question + 1) / QUIZ.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </Card>

            {QUIZ.length > 0 ? (
              <>
                <QuizCard
                  key={question}
                  index={question}
                  title={`Question ${question + 1} of ${QUIZ.length}`}
                />

                <div className="flex flex-wrap justify-between gap-2">
                  <Button
                    variant="glass"
                    disabled={question === 0}
                    onClick={() => setQuestion((current) => current - 1)}
                  >
                    Previous
                  </Button>

                  <Button
                    onClick={() =>
                      setQuestion((current) => (current + 1) % QUIZ.length)
                    }
                  >
                    {question === QUIZ.length - 1
                      ? "Restart quiz"
                      : "Next question"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Card>
                <p className="text-sm text-zinc-400">
                  No quiz questions are available right now.
                </p>
              </Card>
            )}
          </div>
        )}

        {tab === "If it happens" && (
          <div className="space-y-4">
            <Card className="space-y-3 border-rose-500/20">
              <div className="flex items-center gap-2 text-rose-300">
                <ShieldAlert className="h-5 w-5" />
                <CardTitle>If you think you've been scammed</CardTitle>
              </div>
              <CardDescription>
                Stay calm. Act quickly, but use official channels and
                never share additional sensitive information with someone
                who contacts you unexpectedly.
              </CardDescription>
            </Card>

            <Card className="space-y-4">
              <div>
                <CardTitle>Response checklist</CardTitle>
                <CardDescription>
                  Follow these steps as appropriate to your situation.
                </CardDescription>
              </div>

              <ol className="space-y-4">
                {RESPONSE_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-sm font-semibold text-rose-300">
                      {index + 1}
                    </span>
                    <p className="pt-1 text-sm leading-6 text-zinc-300">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="space-y-2 border-emerald-500/20 bg-emerald-500/[0.035]">
              <div className="flex items-center gap-2 text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
                <CardTitle>Remember</CardTitle>
              </div>
              <p className="text-sm leading-6 text-zinc-300">
                Contact your bank or service provider using its official
                app, website, or published phone number. In India, report
                financial cyber fraud promptly through the official
                national cybercrime helpline at 1930 or the
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="mx-1 font-medium text-emerald-300 underline underline-offset-4"
                >
                  National Cyber Crime Reporting Portal
                </a>
                .
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
