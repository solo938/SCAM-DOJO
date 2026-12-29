import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileText,
  Languages,
  Loader2,
  Phone,
  PhoneOff,
  RefreshCw,
  ShieldCheck,
  Signal,
  Sparkles,
  UserRound,
} from "lucide-react";
import {
  getVoiceStatus,
  getVoiceDisclosure,
  startRealCall,
  refreshRealCall,
  stopRealCall,
  type VoiceStatus,
  type RealCall,
  type Language,
} from "@/features/dojo/api";

const terminalStatuses = new Set([
  "completed", "ended", "failed", "stopped", "cancelled",
  "no_answer", "busy", "rejected",
]);

const fieldClass =
  "w-full min-h-12 rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-400/20";

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass rounded-2xl border border-white/[0.08] p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-2 block text-sm font-medium text-zinc-300">
      {children}
    </span>
  );
}

export default function LiveCallArena() {
  const [status, setStatus] = useState<VoiceStatus | null>(null);
  const [phone, setPhone] = useState("");
  const [scenario, setScenario] = useState("");
  const [language, setLanguage] = useState<Language>("en-IN");
  const [level, setLevel] = useState(1);
  const [disclosure, setDisclosure] = useState("");
  const [consent, setConsent] = useState(false);
  const [call, setCall] = useState<RealCall | null>(null);
  const [stopInstruction, setStopInstruction] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadStatus = useCallback(async () => {
    try {
      const result = await getVoiceStatus();
      setStatus(result);
      setScenario((current) => current || result.scenarios[0]?.id || "");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDisclosure = useCallback(async () => {
    if (!scenario) return;
    setDisclosure("");
    setConsent(false);
    try {
      const result = await getVoiceDisclosure(scenario, level, language);
      setDisclosure(String(result.disclosure ?? ""));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [scenario, level, language]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    void loadDisclosure();
  }, [loadDisclosure]);

  useEffect(() => {
    if (!call || terminalStatuses.has(call.status.toLowerCase()) || call.tracking_stopped) {
      return;
    }

    const timer = window.setInterval(async () => {
      try {
        const updated = await refreshRealCall(call.id);
        setCall(updated);
      } catch (e) {
        setError((e as Error).message);
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [call]);

  async function placeCall() {
    setBusy(true);
    setError("");
    setStopInstruction("");
    try {
      const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");
      const result = await startRealCall({
        phone: normalizedPhone,
        consent: true,
        scenario,
        level,
        language,
      });
      setCall(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function stopTracking() {
    if (!call) return;
    setBusy(true);
    setError("");
    try {
      const result = await stopRealCall(call.id);
      setCall(result);
      const extra = result as RealCall & { instruction?: string };
      setStopInstruction(
        extra.instruction ||
        "Tracking has stopped. Hang up on your phone or say a supported stop phrase to end the call."
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function refreshCall() {
    if (!call) return;
    setBusy(true);
    try {
      setCall(await refreshRealCall(call.id));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const active = Boolean(
    call &&
    !terminalStatuses.has(call.status.toLowerCase()) &&
    !call.tracking_stopped
  );

  if (loading) {
    return (
      <div className="glass flex min-h-48 items-center justify-center gap-3 rounded-2xl p-6 text-sm text-zinc-300">
        <Loader2 className="size-5 animate-spin text-red-400" />
        Checking voice service configuration…
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-red-950/50 via-zinc-950 to-zinc-950 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-red-500/10 blur-3xl" />
        <div className="relative">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-300">
            <Signal className="size-3.5" />
            Live training environment
          </div>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Live Call Arena
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
                Experience realistic social-engineering scenarios through a controlled AI training call.
                Learn to recognise pressure tactics before they become real threats.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="size-4 text-emerald-400" />
              Consent-based practice
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`flex size-11 items-center justify-center rounded-xl ${status?.configured ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
              <ShieldCheck className={`size-5 ${status?.configured ? "text-emerald-400" : "text-amber-400"}`} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Voice service</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Sarvam Voice Agents configuration
              </p>
            </div>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${status?.configured ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-300"}`}>
            <span className={`size-1.5 rounded-full ${status?.configured ? "bg-emerald-400" : "bg-amber-400"}`} />
            {status?.configured ? "Configuration ready" : "Not configured"}
          </span>
        </div>
        {!status?.configured && (
          <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
            Real calls are unavailable until the backend configuration is complete.
            {status?.missing?.length ? (
              <p className="mt-2 text-xs text-amber-200/70">
                Missing settings: {status.missing.join(", ")}
              </p>
            ) : null}
          </div>
        )}
      </Panel>

      {!call && (
        <>
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <Panel className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-red-300">
                  <Sparkles className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Call setup</span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-white">Configure your training session</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Choose a scenario and receive a simulated scam call on your own phone.
                </p>
              </div>

              <div>
                <FieldLabel>Your mobile number</FieldLabel>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="arena-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`${fieldClass} pl-11`}
 style={{ paddingLeft: "2.75rem" }}
                  />
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  Use your own Indian mobile number. Keep your phone nearby.
                </p>
              </div>

              <div>
                <FieldLabel>Scam scenario</FieldLabel>
                <select
                  id="arena-scenario"
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className={fieldClass}
                >
                  {status?.scenarios.map((item) => (
                    <option key={item.id} value={item.id}>{item.title}</option>
                  ))}
                </select>
                {status?.scenarios.find((item) => item.id === scenario)?.description && (
                  <p className="mt-2 text-xs leading-5 text-zinc-500">
                    {status.scenarios.find((item) => item.id === scenario)?.description}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel>Call language</FieldLabel>
                  <div className="relative">
                    <Languages className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                    <select
                      id="arena-language"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as Language)}
                      className={`${fieldClass} pl-11`}
 style={{ paddingLeft: "2.75rem" }}
                    >
                      {status?.language_options.map((item) => (
                        <option key={item.code} value={item.code}>{item.name || item.code}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <FieldLabel>Difficulty level</FieldLabel>
                  <select
                    id="arena-level"
                    value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                    className={fieldClass}
                  >
                    {status?.levels.map((item) => (
                      <option key={item.id} value={item.id}>
                        Level {item.id} — {item.name || ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
                    <AlertTriangle className="size-5 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-amber-200">AI safety disclosure</h3>
                    <p className="text-xs text-amber-200/60">Please read before starting</p>
                  </div>
                </div>
                {disclosure ? (
                  <p className="mt-4 text-sm leading-6 text-zinc-200">{disclosure}</p>
                ) : (
                  <p className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
                    <Loader2 className="size-4 animate-spin" />
                    Loading disclosure…
                  </p>
                )}
                <div className="mt-4 border-t border-amber-500/10 pt-3">
                  <p className="text-xs leading-5 text-zinc-400">
                    This is a fictional cybersecurity exercise. Never share real OTPs, passwords,
                    CVVs, card or bank details, UPI PINs, Aadhaar or PAN information.
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/20">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 size-4 shrink-0 accent-red-500"
                />
                <span className="text-sm leading-6 text-zinc-300">
                  I have read the disclosure. I understand this is an AI-generated training call,
                  I am providing my own phone number, and I explicitly consent to receiving this call.
                </span>
              </label>

              <button
                type="button"
                onClick={() => void placeCall()}
                disabled={
                  !status?.configured ||
                  !phone.trim() ||
                  !scenario ||
                  !disclosure ||
                  !consent ||
                  busy
                }
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? <Loader2 className="size-5 animate-spin" /> : <Phone className="size-5" />}
                {busy ? "Starting call…" : "I consent — call my phone"}
              </button>
              <p className="text-center text-xs text-zinc-500">
                Call charges may apply. Each call is subject to configured usage limits.
              </p>
            </Panel>

            <aside className="space-y-4">
              <Panel>
                <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10">
                  <ShieldCheck className="size-5 text-sky-300" />
                </div>
                <h3 className="mt-4 font-semibold text-white">A safe practice space</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Learn how scammers create urgency, impersonate trusted organisations,
                  and pressure people into revealing information.
                </p>
              </Panel>

              <Panel>
                <h3 className="font-semibold text-white">Session checklist</h3>
                <ul className="mt-4 space-y-4">
                  {[
                    ["Your own phone", "Keep your mobile with you."],
                    ["Read the disclosure", "Understand the AI training call."],
                    ["Give explicit consent", "You decide whether to start."],
                    ["Stay alert", "Never reveal real sensitive information."],
                  ].map(([title, description]) => (
                    <li key={title} className="flex gap-3">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                      <div>
                        <p className="text-sm font-medium text-zinc-200">{title}</p>
                        <p className="mt-1 text-xs leading-5 text-zinc-500">{description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            </aside>
          </div>
        </>
      )}

      {call && (
        <div className="space-y-5">
          <Panel>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <Signal className="size-3.5" />
                  Training session
                </div>
                <h2 className="mt-2 text-xl font-bold text-white">{call.scenario_title}</h2>
                <p className="mt-1 text-xs text-zinc-500">Session details and call activity</p>
              </div>
              <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${active ? "bg-emerald-500/10 text-emerald-300" : "bg-zinc-500/10 text-zinc-300"}`}>
                <span className={`size-2 rounded-full ${active ? "animate-pulse bg-emerald-400" : "bg-zinc-500"}`} />
                {call.status}
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-zinc-950/50 p-4">
                <UserRound className="size-4 text-zinc-500" />
                <p className="mt-3 text-xs text-zinc-500">Phone number</p>
                <p className="mt-1 font-medium text-white">{call.phone_masked}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-zinc-950/50 p-4">
                <Sparkles className="size-4 text-zinc-500" />
                <p className="mt-3 text-xs text-zinc-500">Difficulty</p>
                <p className="mt-1 font-medium text-white">Level {call.level}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-zinc-950/50 p-4">
                <Languages className="size-4 text-zinc-500" />
                <p className="mt-3 text-xs text-zinc-500">Language</p>
                <p className="mt-1 font-medium text-white">{call.language}</p>
              </div>
            </div>

            {call.failure_reason && (
              <div role="alert" className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="size-4" />
                  Call issue
                </div>
                <p className="mt-2">{call.failure_reason}</p>
              </div>
            )}

            {active && (
              <div role="status" className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <Phone className="size-4" />
                  Your phone should be ringing or connected
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  If you want to end the exercise, say “stop” or “hang up” to the agent,
                  or hang up directly on your phone.
                </p>
              </div>
            )}
          </Panel>

          {call.transcript && call.transcript.length > 0 && (
            <Panel>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10">
                  <FileText className="size-5 text-sky-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Call transcript</h3>
                  <p className="text-xs text-zinc-500">{call.transcript.length} recorded entries</p>
                </div>
              </div>
              <div
                aria-label="Call transcript"
                className="mt-5 max-h-96 space-y-3 overflow-y-auto pr-1"
              >
                {call.transcript.map((entry, index) => (
                  <div key={`${index}-${entry.role}`} className="rounded-xl border border-white/[0.06] bg-zinc-950/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      {entry.role}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-200">
                      {entry.text}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {call.evaluation && (
            <Panel className="border-emerald-500/20">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <CheckCircle2 className="size-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Training evaluation</h3>
                  <p className="text-xs text-zinc-500">Your performance feedback</p>
                </div>
              </div>
              <p className="mt-5 text-3xl font-bold text-emerald-300">
                {call.evaluation.score}
              </p>
              <p className="mt-1 text-sm font-medium text-white">{call.evaluation.verdict}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{call.evaluation.advice}</p>
            </Panel>
          )}

          {stopInstruction && (
            <div role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-amber-100">
              <div className="mb-1 flex items-center gap-2 font-semibold">
                <AlertTriangle className="size-4" />
                Tracking stopped
              </div>
              {stopInstruction}
            </div>
          )}

          <Panel>
            <h3 className="font-semibold text-white">Session controls</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Refresh the latest report or stop tracking this session.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void refreshCall()}
                disabled={busy}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10 disabled:opacity-40"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                Refresh report
              </button>
              {active && (
                <button
                  type="button"
                  onClick={() => void stopTracking()}
                  disabled={busy}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-40"
                >
                  <PhoneOff className="size-4" />
                  Stop tracking
                </button>
              )}
              {!active && (
                <button
                  type="button"
                  onClick={() => {
                    setCall(null);
                    setStopInstruction("");
                    setConsent(false);
                    setPhone("");
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
                >
                  <Phone className="size-4" />
                  New practice call
                </button>
              )}
            </div>
            <div className="mt-5 flex items-start gap-2 border-t border-white/[0.06] pt-4">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <p className="text-xs leading-5 text-zinc-500">
                Stopping tracking does not remotely hang up your phone. Samvaad does not expose
                a remote hang-up API here. Hang up on your phone or use the agent's stop phrase.
              </p>
            </div>
          </Panel>
        </div>
      )}
    </section>
  );
}
