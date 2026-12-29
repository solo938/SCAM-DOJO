import { useEffect, useState } from "react";
import {
  Award,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  getFinalExam,
  submitFinalExam,
  issueCertificate,
  type CertificateResult,
  type ExamResult,
  type FinalExam as FinalExamData,
} from "@/features/dojo/api";

export default function FinalExam({
  zoneTokens,
  bossToken,
}: {
  zoneTokens: string[];
  bossToken?: string;
}) {
  const [exam, setExam] = useState<FinalExamData | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [certificateName, setCertificateName] = useState("");
  const [certificate, setCertificate] = useState<CertificateResult | null>(null);
  const [certificateBusy, setCertificateBusy] = useState(false);
  const [certificateError, setCertificateError] = useState("");

  useEffect(() => {
    let active = true;

    getFinalExam()
      .then((data) => {
        if (active) setExam(data);
      })
      .catch((e: Error) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = exam?.questions.length ?? 0;
  const progress = totalQuestions
    ? (answeredCount / totalQuestions) * 100
    : 0;

  async function createCertificate() {
    if (!result?.passed || !result.exam_token || zoneTokens.length !== 10) {
      setCertificateError(
        "Complete all 10 zones and pass the final exam first.",
      );
      return;
    }

    if (!certificateName.trim()) {
      setCertificateError("Enter the name for your certificate.");
      return;
    }

    setCertificateBusy(true);
    setCertificateError("");

    try {
      const issued = await issueCertificate({
        name: certificateName.trim(),
        zone_tokens: zoneTokens,
        exam_token: result.exam_token,
        ...(bossToken ? { boss_token: bossToken } : {}),
      });

      setCertificate(issued);
    } catch (e) {
      setCertificateError((e as Error).message);
    } finally {
      setCertificateBusy(false);
    }
  }

  async function submit() {
    if (!exam) return;

    if (exam.questions.some((question) => !answers[question.id])) {
      setError("Answer every question before submitting your exam.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const assessment = await submitFinalExam(exam.exam_id, answers);
      setResult(assessment);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function retryExam() {
    setLoading(true);
    setError("");
    setAnswers({});
    setResult(null);
    setCertificate(null);
    setCertificateError("");

    try {
      const nextExam = await getFinalExam();
      setExam(nextExam);
    } catch (e) {
      setError((e as Error).message);
      setExam(null);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <section
        className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center gap-4 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
        </div>
        <div>
          <h2 className="font-semibold text-white">Preparing your exam</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Loading your final challenge…
          </p>
        </div>
      </section>
    );
  }

  if (!exam) {
    return (
      <section className="mx-auto max-w-3xl space-y-5 text-white">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-2xl font-bold">Exam unavailable</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            We couldn't prepare your final exam. Please try again.
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-400/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}
          <button
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            <RotateCcw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-7 pb-10 text-white">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            FINAL CHALLENGE
          </span>
          <span className="text-xs text-zinc-500">Scam Dojo assessment</span>
        </div>

        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {exam.title || "Final Defence Exam"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400 sm:text-base">
            Put your scam-awareness skills to the test. Read each scenario
            carefully and choose the safest response.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <ClipboardCheck className="h-4 w-4" />
            <span className="text-xs font-medium">Total questions</span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums">
            {exam.total_questions}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <CheckCircle2 className="h-4 w-4" />
            <span className="text-xs font-medium">Your progress</span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums">
            {answeredCount}
            <span className="text-base font-medium text-zinc-500">
              {" "}/ {totalQuestions}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <Award className="h-4 w-4" />
            <span className="text-xs font-medium">Required to pass</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-300">
            {exam.pass_percentage}%
          </p>
        </div>
      </div>

      {!result ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-zinc-300">Exam completion</span>
              <span className="tabular-nums text-zinc-400">
                {Math.round(progress)}%
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="Exam completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            {exam.questions.map((question, index) => (
              <article
                key={question.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-emerald-300">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/10">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    QUESTION {index + 1}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-400">
                    Zone {question.zone_id}
                  </span>
                </div>

                <h2 className="mt-5 text-base font-semibold leading-7 sm:text-lg">
                  {question.question}
                </h2>

                <fieldset className="mt-5 space-y-2">
                  <legend className="mb-3 text-xs font-medium text-zinc-500">
                    Choose one answer
                  </legend>

                  {question.options.map((option) => {
                    const selected = answers[question.id] === option.id;

                    return (
                      <label
                        key={option.id}
                        className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-6 transition-colors focus-within:ring-2 focus-within:ring-emerald-400/60 ${
                          selected
                            ? "border-emerald-400/60 bg-emerald-400/10 text-white"
                            : "border-white/10 bg-black/10 text-zinc-300 hover:border-white/20 hover:bg-white/[0.04]"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`exam-${question.id}`}
                          value={option.id}
                          checked={selected}
                          onChange={() => {
                            setAnswers((old) => ({
                              ...old,
                              [question.id]: option.id,
                            }));
                            setError("");
                          }}
                          className="mt-1 h-4 w-4 shrink-0 accent-emerald-400"
                        />
                        <span className="flex-1">{option.text}</span>
                        {selected && (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                            aria-hidden="true"
                          />
                        )}
                      </label>
                    );
                  })}
                </fieldset>
              </article>
            ))}
          </div>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">Ready to submit?</p>
                <p className="mt-1 text-sm text-zinc-400">
                  {answeredCount === totalQuestions
                    ? "All questions answered. You can submit your exam."
                    : `${totalQuestions - answeredCount} question${totalQuestions - answeredCount === 1 ? "" : "s"} remaining.`}
                </p>
              </div>

              <button
                onClick={() => void submit()}
                disabled={busy}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 sm:w-auto"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating answers…
                  </>
                ) : (
                  <>
                    Submit final exam
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-8">
            <div className="mx-auto max-w-xl text-center">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  result.passed
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "bg-amber-400/10 text-amber-300"
                }`}
              >
                {result.passed ? (
                  <Award className="h-9 w-9" />
                ) : (
                  <RotateCcw className="h-8 w-8" />
                )}
              </div>

              <p className="mt-5 text-xs font-bold tracking-widest text-zinc-500">
                FINAL EXAM RESULT
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                {result.passed
                  ? "You've passed the exam!"
                  : "Keep learning and try again"}
              </h2>

              <p
                className={`mt-5 text-5xl font-bold tabular-nums ${
                  result.passed ? "text-emerald-300" : "text-amber-300"
                }`}
              >
                {result.score}%
              </p>
              <p className="mt-2 text-sm text-zinc-400">
                {result.correct} correct out of {result.total}
              </p>

              <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${
                    result.passed ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, result.score))}%`,
                  }}
                />
              </div>
            </div>

            <p className="mt-7 rounded-xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-zinc-300">
              {result.verdict}
            </p>

            {result.passed && result.exam_token && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                <div>
                  <p className="text-sm font-semibold text-emerald-200">
                    Exam completion verified
                  </p>
                  <p className="mt-1 text-sm leading-6 text-zinc-300">
                    The server has issued your exam completion token. You can
                    now check your certificate eligibility.
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-bold">Answer review</h3>
              <p className="mt-1 text-sm text-zinc-400">
                Review the explanations to reinforce what you've learned.
              </p>
            </div>

            {result.details.map((detail, index) => (
              <article
                key={`${index}-${detail.question}`}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  {detail.correct ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-6">
                      {index + 1}. {detail.question}
                    </p>
                    <p
                      className={`mt-2 text-xs font-semibold ${
                        detail.correct ? "text-emerald-300" : "text-red-300"
                      }`}
                    >
                      {detail.correct ? "CORRECT" : "INCORRECT"}
                    </p>

                    {!detail.correct && (
                      <div className="mt-3 rounded-xl bg-emerald-400/[0.07] p-3">
                        <p className="text-xs font-semibold text-emerald-300">
                          Correct answer
                        </p>
                        <p className="mt-1 text-sm leading-6 text-zinc-300">
                          {detail.answer}
                        </p>
                      </div>
                    )}

                    {detail.explanation && (
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-zinc-400">
                          WHY THIS MATTERS
                        </p>
                        <p className="mt-1 text-sm leading-6 text-zinc-400">
                          {detail.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>

          {result.passed && result.exam_token && (
            <section className="space-y-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.04] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">SCAM DOJO Certificate</h3>
                  <p className="mt-1 text-sm leading-6 text-zinc-400">
                    Your final exam is complete. Check your verified zone
                    progress to see whether certificate issuance is available.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 p-4">
                <div>
                  <p className="text-sm font-medium">Verified zone tokens</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    All 10 zones are required
                  </p>
                </div>
                <p className="text-lg font-bold tabular-nums text-emerald-300">
                  {zoneTokens.length}/10
                </p>
              </div>

              {certificate ? (
                <div className="space-y-3 rounded-xl border border-emerald-400/20 bg-black/20 p-5">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                    <p className="font-bold">Certificate issued</p>
                  </div>
                  <h4 className="text-xl font-bold">{certificate.title}</h4>
                  <p className="text-sm text-zinc-300">
                    Issued to {certificate.name}
                  </p>
                  <div className="rounded-lg bg-white/[0.04] p-3">
                    <p className="text-xs text-zinc-500">Certificate ID</p>
                    <p className="mt-1 break-all font-mono text-sm text-zinc-200">
                      {certificate.certificate_id}
                    </p>
                  </div>
                  {certificate.accreditation && (
                    <p className="text-sm text-zinc-400">
                      {certificate.accreditation}
                    </p>
                  )}
                  <p className="text-sm leading-6 text-zinc-400">
                    {certificate.verification_note}
                  </p>
                  <p className="text-xs leading-5 text-zinc-500">
                    {certificate.disclaimer}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {zoneTokens.length < 10 && (
                    <p className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-3 text-sm leading-6 text-amber-200">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      Complete all 10 Ultimate Track zones to unlock certificate
                      issuance.
                    </p>
                  )}

                  <div className="space-y-2">
                    <label
                      htmlFor="certificate-name"
                      className="text-sm font-medium text-zinc-200"
                    >
                      Name on certificate
                    </label>
                    <input
                      id="certificate-name"
                      value={certificateName}
                      onChange={(event) => {
                        setCertificateName(event.target.value);
                        setCertificateError("");
                      }}
                      placeholder="Enter your full name"
                      maxLength={100}
                      autoComplete="name"
                      className="min-h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                    />
                  </div>

                  {certificateError && (
                    <p
                      role="alert"
                      className="flex items-start gap-2 rounded-xl bg-red-400/10 p-3 text-sm text-red-200"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {certificateError}
                    </p>
                  )}

                  <button
                    onClick={() => void createCertificate()}
                    disabled={
                      certificateBusy ||
                      zoneTokens.length !== 10 ||
                      !certificateName.trim()
                    }
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                  >
                    {certificateBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Issuing certificate…
                      </>
                    ) : (
                      <>
                        <Award className="h-4 w-4" />
                        Issue my certificate
                      </>
                    )}
                  </button>
                </div>
              )}
            </section>
          )}

          <button
            onClick={() => void retryExam()}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <RotateCcw className="h-4 w-4" />
            Try another exam
          </button>
        </div>
      )}

      <p className="border-t border-white/10 pt-4 text-xs leading-5 text-zinc-500">
        Your answers are evaluated by the Scam Dojo server. Passing this exam
        alone does not automatically issue a certificate. Certificate
        eligibility is verified using your server-issued completion tokens.
      </p>
    </section>
  );
}
