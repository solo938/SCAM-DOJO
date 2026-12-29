import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileText,
  Fingerprint,
  Info,
  Languages,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

import {
  analyzeDocument,
  analyzeText,
  type DocumentResult,
  type Language,
} from "@/features/dojo/api";

export default function DocumentAnalyzer() {
  const [language, setLanguage] = useState<Language>("en-IN");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<DocumentResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    if (!file && text.trim().length < 10) {
      setError("Paste at least 10 characters or upload a supported document.");
      return;
    }

    setBusy(true);
    setError("");
    setResult(null);

    try {
      const assessment = file
        ? await analyzeDocument(file, language)
        : await analyzeText(text.trim(), language);

      setResult(assessment);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function resetInput() {
    setText("");
    setFile(null);
    setResult(null);
    setError("");
  }

  const risk = result?.risk_level?.toLowerCase();
  const riskStyle =
    risk === "high" || risk === "critical"
      ? {
          panel: "border-red-400/25 bg-red-400/[0.07]",
          text: "text-red-300",
          bar: "bg-red-400",
          label: "Elevated risk",
        }
      : risk === "medium"
        ? {
            panel: "border-amber-400/25 bg-amber-400/[0.07]",
            text: "text-amber-300",
            bar: "bg-amber-400",
            label: "Use caution",
          }
        : {
            panel: "border-emerald-400/25 bg-emerald-400/[0.07]",
            text: "text-emerald-300",
            bar: "bg-emerald-400",
            label: "Lower detected risk",
          };

  const score = Math.max(0, Math.min(100, result?.risk_score ?? 0));

  return (
    <section className="mx-auto max-w-6xl space-y-7 text-white">
      <header>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
          <Fingerprint size={14} />
          SCAM DOJO · SECURITY LAB
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Suspicious? Scan it.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Inspect suspicious messages and documents for scam indicators before
          you click, reply, share information or send money.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
        <ShieldAlert size={21} className="mt-0.5 shrink-0 text-amber-300" />
        <div>
          <p className="text-sm font-semibold text-amber-200">
            Protect your personal information
          </p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-400">
            Never upload documents containing passwords, OTPs, UPI PINs, CVVs,
            full card details or other private credentials. Remove personal
            information before submitting content.
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <FileSearch size={20} />
              </div>
              <div>
                <h2 className="font-semibold">New security scan</h2>
                <p className="text-xs text-zinc-500">
                  Choose text or upload a document
                </p>
              </div>
            </div>

            <label className="mb-5 block space-y-2 text-sm">
              <span className="flex items-center gap-2 font-medium text-zinc-300">
                <Languages size={15} className="text-zinc-500" />
                Analysis language
              </span>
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

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="suspicious-text" className="text-sm font-semibold">
                  Paste suspicious content
                </label>
                <span className="text-xs text-zinc-500">Minimum 10 characters</span>
              </div>
              <textarea
                id="suspicious-text"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setFile(null);
                  setResult(null);
                  setError("");
                }}
                rows={7}
                maxLength={12000}
                placeholder="Paste an SMS, WhatsApp message, email or suspicious link description…"
                disabled={busy}
                className="w-full resize-y rounded-xl border border-white/10 bg-zinc-900 p-4 text-sm leading-relaxed text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/10 disabled:opacity-60"
              />
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Text is analyzed for suspicious patterns.</span>
                <span className="tabular-nums">{text.length.toLocaleString()} / 12,000</span>
              </div>
            </div>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Or upload a file
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <label
              htmlFor="document-upload"
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-7 text-center transition ${
                file
                  ? "border-emerald-400/40 bg-emerald-400/[0.05]"
                  : "border-white/15 bg-black/10 hover:border-emerald-400/40 hover:bg-emerald-400/[0.03]"
              }`}
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-white/[0.06] text-zinc-300 transition group-hover:text-emerald-300">
                <Upload size={22} />
              </div>
              <span className="mt-3 text-sm font-semibold">
                Choose a document
              </span>
              <span className="mt-1 text-xs text-zinc-500">
                PDF, PNG, JPG, JPEG, WEBP, TXT or MD
              </span>
              <span className="mt-3 text-xs font-medium text-emerald-300">
                Browse files
              </span>
              <input
                id="document-upload"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md"
                disabled={busy}
                className="sr-only"
                onChange={(event) => {
                  const selectedFile = event.target.files?.[0] ?? null;
                  setFile(selectedFile);
                  setText("");
                  setResult(null);
                  setError("");
                }}
              />
            </label>

            {file && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
                  <FileText size={19} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setResult(null);
                    setError("");
                  }}
                  disabled={busy}
                  aria-label="Remove selected document"
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-3 text-sm text-red-300"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => void analyze()}
              disabled={busy || (!file && text.trim().length < 10)}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
                  Analyzing content…
                </>
              ) : (
                <>
                  <ShieldCheck size={17} />
                  Analyze for scam indicators
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            {(text || file || result) && (
              <button
                type="button"
                onClick={resetInput}
                disabled={busy}
                className="mt-3 min-h-10 w-full text-sm text-zinc-500 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-40"
              >
                Clear and start again
              </button>
            )}
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Info size={17} className="text-emerald-300" />
              What this scanner checks
            </h3>
            <div className="mt-4 space-y-4">
              {[
                ["Suspicious language", "Urgency, threats and pressure tactics."],
                ["Scam indicators", "Patterns associated with common fraud attempts."],
                ["Links and URLs", "Potentially suspicious link characteristics."],
                ["Safer next steps", "Practical advice before taking action."],
              ].map(([title, description]) => (
                <div key={title} className="flex gap-3">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <h3 className="text-sm font-semibold">Before you act</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Never use contact details or links inside a suspicious message to
              verify its claims. Contact the organization through its official
              website or app instead.
            </p>
          </div>
        </aside>
      </div>

      {result && (
        <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldCheck size={15} />
                Scan complete
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                Risk assessment
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Review the findings before deciding what to do next.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs text-zinc-400">
              Automated assessment
            </div>
          </div>

          <div className={`rounded-2xl border p-5 sm:p-6 ${riskStyle.panel}`}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${riskStyle.text}`}>
                  {riskStyle.label}
                </p>
                <p className={`mt-2 text-3xl font-bold capitalize ${riskStyle.text}`}>
                  {result.risk_level}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-400">Risk score</p>
                <p className={`mt-1 text-3xl font-bold tabular-nums ${riskStyle.text}`}>
                  {result.risk_score}
                  <span className="text-base opacity-60"> / 100</span>
                </p>
              </div>
            </div>
            <div
              className="mt-5 h-2.5 overflow-hidden rounded-full bg-black/30"
              role="img"
              aria-label={`Risk score ${score} out of 100`}
            >
              <div
                className={`h-full rounded-full transition-all duration-700 ${riskStyle.bar}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs text-zinc-500">Detected category</p>
              <p className="mt-2 font-semibold text-zinc-200">
                {result.category_label ?? result.category}
              </p>
            </div>
            {result.engine && (
              <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                <p className="text-xs text-zinc-500">Analysis engine</p>
                <p className="mt-2 font-semibold text-zinc-200">{result.engine}</p>
              </div>
            )}
          </div>

          {result.signals.length > 0 && (
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <AlertTriangle size={17} className="text-amber-300" />
                Detected warning signals
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {result.signals.map((signal, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-relaxed text-zinc-300"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-300" />
                    <span>
                      {typeof signal === "string"
                        ? signal
                        : JSON.stringify(signal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.url_warnings && result.url_warnings.length > 0 && (
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <ShieldAlert size={17} className="text-amber-300" />
                Link warnings
              </h3>
              <div className="space-y-2">
                {result.url_warnings.map((warning, index) => (
                  <p
                    key={index}
                    className="rounded-xl border border-amber-400/15 bg-amber-400/[0.05] p-3 text-sm leading-relaxed text-amber-200"
                  >
                    {typeof warning === "string"
                      ? warning
                      : JSON.stringify(warning)}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] p-5">
            <h3 className="flex items-center gap-2 font-semibold text-emerald-300">
              <ShieldCheck size={18} />
              Recommended action
            </h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-300">
              {result.advice}
            </p>
          </div>

          {result.disclaimer && (
            <p className="text-xs leading-relaxed text-zinc-500">
              {result.disclaimer}
            </p>
          )}

          <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-zinc-500">
            This automated assessment is a warning aid, not proof that a
            message or document is safe. Verify claims independently through
            official channels.
          </p>
        </div>
      )}
    </section>
  );
}
