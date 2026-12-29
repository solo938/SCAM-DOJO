import { useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  BookOpen,
  Brain,
  Check,
  ChevronRight,
  CircleHelp,
  FileSearch,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

import {
  askSensei,
  type Language,
  type SenseiResult,
} from "@/features/dojo/api";

const MODES = [
  { id: "ask", label: "Ask Sensei", description: "Ask anything about online safety.", icon: MessageCircle },
  { id: "explain_mistake", label: "Explain Mistake", description: "Understand what went wrong.", icon: BookOpen },
  { id: "analyze_message", label: "Analyze Message", description: "Check a suspicious message.", icon: FileSearch },
  { id: "generate_practice", label: "Practice", description: "Generate a practice challenge.", icon: Target },
  { id: "hint", label: "Give Me a Hint", description: "Get a clue without revealing the answer.", icon: Lightbulb },
  { id: "weak_areas", label: "Weak Areas", description: "Work on skills that need improvement.", icon: Brain },
] as const;

type Mode = (typeof MODES)[number]["id"];

interface Message {
  role: "user" | "sensei";
  text: string;
  mode?: string;
  source?: string;
}

const QUICK_PROMPTS = [
  "How do I identify a fake UPI payment screenshot?",
  "Someone sent me a suspicious bank KYC link.",
  "How do fake job offer scams work?",
];

export default function Sensei() {
  const [language, setLanguage] = useState<Language>("en-IN");
  const [mode, setMode] = useState<Mode>("ask");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const activeMode = MODES.find((item) => item.id === mode)!;

  async function sendMessage() {
    const prompt = question.trim();
    if (!prompt || busy) return;

    setError("");
    setBusy(true);
    setMessages((old) => [...old, { role: "user", text: prompt }]);
    setQuestion("");

    try {
      const result: SenseiResult = await askSensei({
        question: prompt,
        mode,
        language,
      });

      setMessages((old) => [
        ...old,
        {
          role: "sensei",
          text: result.answer,
          mode: result.mode,
          source: result.source,
        },
      ]);
    } catch (e) {
      setError((e as Error).message);
      setQuestion(prompt);
    } finally {
      setBusy(false);
    }
  }

  function clearConversation() {
    setMessages([]);
    setError("");
  }

  return (
    <section className="mx-auto max-w-6xl space-y-7 text-white">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <Sparkles size={14} />
            YOUR PERSONAL AI TUTOR
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Meet your AI Sensei.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Learn to recognize manipulation, understand scam tactics and
            practise safer decisions with your personal cybersecurity tutor.
          </p>
        </div>

        <label className="block w-full space-y-2 text-sm sm:w-44">
          <span className="font-medium text-zinc-400">Response language</span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
            className="min-h-11 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 text-white outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
          >
            <option value="en-IN">English</option>
            <option value="hi-IN">हिन्दी</option>
            <option value="ta-IN">தமிழ்</option>
          </select>
        </label>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {MODES.map((item) => {
          const Icon = item.icon;
          const selected = mode === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setMode(item.id)}
              className={`group flex min-h-24 items-start gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 ${
                selected
                  ? "border-emerald-400/50 bg-emerald-400/10"
                  : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
              }`}
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  selected
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "bg-white/[0.06] text-zinc-400 group-hover:text-white"
                }`}
              >
                <Icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {item.label}
                  {selected && <Check size={14} className="text-emerald-300" />}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 shadow-xl shadow-black/10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Sensei training room</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                {activeMode.label} · {messages.length} messages
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearConversation}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <RotateCcw size={14} />
              Clear conversation
            </button>
          )}
        </div>

        <div
          className="min-h-[340px] space-y-5 p-4 sm:min-h-[400px] sm:p-6"
          aria-live="polite"
          aria-relevant="additions"
        >
          {messages.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300">
                <Sparkles size={29} />
              </div>
              <h3 className="mt-5 text-lg font-semibold">
                Your training starts here.
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
                Ask about phishing, UPI fraud, fake job offers, impersonation
                or any suspicious message. Sensei is ready to help.
              </p>

              <div className="mt-7 w-full max-w-xl">
                <p className="mb-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Try asking
                </p>
                <div className="grid gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setQuestion(prompt)}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-left text-sm text-zinc-300 transition hover:border-emerald-400/30 hover:bg-emerald-400/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <span>{prompt}</span>
                      <ChevronRight size={16} className="shrink-0 text-zinc-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "sensei" && (
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                    <Sparkles size={17} />
                  </div>
                )}

                <article
                  className={`max-w-[88%] rounded-2xl p-4 sm:max-w-[80%] ${
                    message.role === "user"
                      ? "rounded-tr-md bg-emerald-500/15 text-white"
                      : "rounded-tl-md border border-white/10 bg-zinc-900 text-zinc-200"
                  }`}
                >
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    {message.role === "user" ? "You" : "AI Sensei"}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm leading-7">
                    {message.text}
                  </p>
                  {message.source && (
                    <p className="mt-3 border-t border-white/10 pt-2 text-xs text-zinc-500">
                      Source: {message.source}
                    </p>
                  )}
                </article>

                {message.role === "user" && (
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-xs font-bold text-zinc-300">
                    YOU
                  </div>
                )}
              </div>
            ))
          )}

          {busy && (
            <div className="flex items-center gap-3" role="status">
              <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Sparkles size={17} />
              </div>
              <div className="rounded-xl border border-white/10 bg-zinc-900 px-4 py-3">
                <p className="text-sm text-emerald-300">
                  Sensei is thinking…
                </p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mx-4 mb-4 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-sm text-red-300 sm:mx-6"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void sendMessage();
          }}
          className="border-t border-white/10 bg-white/[0.02] p-4 sm:p-6"
        >
          <label htmlFor="sensei-question" className="mb-2 block text-sm font-medium text-zinc-300">
            Message your Sensei
          </label>
          <div className="rounded-2xl border border-white/10 bg-zinc-900 transition focus-within:border-emerald-400/50 focus-within:ring-2 focus-within:ring-emerald-400/10">
            <textarea
              id="sensei-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder="Ask a question or paste a suspicious message…"
              rows={3}
              maxLength={12000}
              disabled={busy}
              className="w-full resize-y bg-transparent p-4 text-sm leading-relaxed text-white outline-none placeholder:text-zinc-600 disabled:opacity-60"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-4 py-3">
              <p className="text-xs text-zinc-500">
                {question.length.toLocaleString()} / 12,000
                <span className="mx-2 text-zinc-700">·</span>
                Shift + Enter for a new line
              </p>
              <button
                type="submit"
                disabled={busy || !question.trim()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? "Thinking…" : "Send"}
                <ArrowUp size={16} />
              </button>
            </div>
          </div>

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-zinc-500">
            <CircleHelp size={14} className="mt-0.5 shrink-0" />
            Never share OTPs, passwords, PINs, CVVs or banking credentials.
            You can paste suspicious messages after removing personal details.
          </p>
        </form>
      </div>
    </section>
  );
}
