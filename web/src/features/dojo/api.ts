const BASE = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, init);

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail =
      typeof body?.detail === "string"
        ? body.detail
        : `Request failed (${response.status})`;

    throw new Error(detail);
  }

  return response.json() as Promise<T>;
}

const postJson = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// Shared types
export type Language = "en-IN" | "hi-IN" | "ta-IN";

export interface Zone {
  id: number;
  slug: string;
  icon?: string;
  level: string;
  xp: number;
  title: Record<string, string> | string;
  summary: Record<string, string> | string;
  lessons: Array<{
    id: string;
    title: Record<string, string> | string;
    body: Record<string, string> | string;
    example?: string;
  }>;
  warning_signs: string[];
  simulation: {
    kind: string;
    title: string;
    sender?: string;
    body: string;
    choices: Array<{
      id: string;
      label: string;
      safe: boolean;
      feedback: string;
      xp?: number;
    }>;
  };
  quiz: Array<{
    id: string;
    question: string;
    options: Array<{ id: string; text: string }>;
  }>;
  [key: string]: unknown;
}

export interface AssessmentResult {
  zone_id: number;
  mode: string;
  practice_only?: boolean;
  score: number;
  passed: boolean;
  pass_threshold?: number;
  xp_earned: number;
  simulation?: {
    safe: boolean;
    feedback: string;
    xp: number;
  };
  quiz?: {
    correct: number;
    total: number;
    details: Array<{
      id: string;
      question: string;
      correct: boolean;
      picked: string;
      answer: string;
      explanation: string;
    }>;
  };
  mistake_explanation?: string;
  safer_alternative?: string;
  psychology?: unknown;
  zone_token: string | null;
  boss_token?: string | null;
  verdict: string;
}

export interface FinalExam {
  exam_id: string;
  title: string;
  total_questions: number;
  pass_percentage: number;
  questions: Array<{
    id: string;
    zone_id: number;
    question: string;
    options: Array<{ id: string; text: string }>;
  }>;
}

export interface ExamResult {
  score: number;
  passed: boolean;
  pass_percentage: number;
  correct: number;
  total: number;
  details: Array<{
    question: string;
    correct: boolean;
    picked: string;
    answer: string;
    explanation: string;
  }>;
  exam_token: string | null;
  verdict: string;
}

export interface VoiceStatus {
  configured: boolean;
  missing: string[];
  languages: string[];
  language_options: Array<{ code: Language; name?: string }>;
  levels: Array<{ id: number; name?: string; description?: string }>;
  scenarios: Array<{
    id: string;
    title: string;
    category?: string;
    description?: string;
    persona?: string;
  }>;
  limits?: Record<string, unknown>;
  remote_hangup_supported: boolean;
  stop_phrases: string[];
}

export interface RealCall {
  id: string;
  attempt_id: string;
  phone_masked: string;
  scenario: string;
  scenario_title: string;
  level: number;
  level_name: string;
  language: Language;
  status: string;
  remote_status: string | null;
  tracking_stopped: boolean;
  remote_hangup_supported: false;
  duration: number | null;
  interaction_id: string | null;
  failure_reason: string | null;
  ended_by: string | null;
  disclosure: string;
  disclosure_source: string;
  disclosure_acknowledged: boolean;
  created: number;
  max_call_seconds: number;
  stop_phrases: string[];
  transcript?: Array<{ role: string; text: string }>;
  evaluation?: {
    score: number;
    verdict: string;
    advice: string;
    [key: string]: unknown;
  } | null;
  sync_error?: string;
}

export interface SenseiResult {
  answer: string;
  source?: string;
  model?: string;
  mode: string;
  language: Language;
  cached?: boolean;
}

export interface DocumentResult {
  risk_level: string;
  risk_score: number;
  prism_score?: number;
  signals: unknown[];
  category: string;
  category_label?: string;
  category_scores?: Record<string, number>;
  urls?: unknown[];
  url_warnings?: unknown[];
  excerpt_redacted?: string;
  advice: string;
  engine?: string;
  disclaimer?: string;
}

export interface CertificateResult {
  name: string;
  issued_at: string;
  certificate_id: string;
  zones_completed: number;
  best_score: number;
  exam_score: number;
  boss_passed: boolean;
  title: string;
  certificate_type: string;
  accreditation: string;
  disclaimer: string;
  verification_note: string;
}

// Ultimate Track
export const getCurriculum = (language: Language = "en-IN") =>
  request<{ language: Language; zones: Zone[]; mastery_threshold: number; exam_pass_percentage: number }>(
    `/curriculum?lang=${language}`,
    { signal: AbortSignal.timeout(30000) },
  );

export const getZone = (zoneId: number, language: Language = "en-IN") =>
  request<{ zone: Zone; categories: unknown[] }>(
    `/zones/${zoneId}?lang=${language}`,
    { signal: AbortSignal.timeout(30000) },
  );

export const assessZone = (body: {
  zone_id: number;
  simulation_choice: string;
  quiz: Record<string, string>;
  variation_id?: string;
  boss_choices?: string[] | Record<string, string>;
}) => request<AssessmentResult>("/assess", postJson(body));

// Final Defence Exam
export const getFinalExam = () => request<FinalExam>("/final-exam");

export const submitFinalExam = (
  exam_id: string,
  answers: Record<string, string>,
) => request<ExamResult>("/final-exam", postJson({ exam_id, answers }));

// AI Sensei
export const askSensei = (body: {
  question: string;
  mode:
    | "ask"
    | "explain_mistake"
    | "analyze_message"
    | "generate_practice"
    | "hint"
    | "weak_areas";
  language: Language;
  zone_id?: number;
  wrong_answer?: string;
  context?: string;
}) => request<SenseiResult>("/sensei", postJson(body));

// Document Analyzer
export const analyzeText = (text: string, language: Language = "en-IN") =>
  request<DocumentResult>(
    "/documents/analyze-text",
    postJson({ text, language }),
  );

export const analyzeDocument = (
  file: File,
  language: Language = "en-IN",
) => {
  const form = new FormData();
  form.append("file", file);
  form.append("language", language);

  return request<DocumentResult>("/documents/analyze", {
    method: "POST",
    body: form,
  });
};

// Achievements and certificate
export const getAchievements = () =>
  request<{ achievements: unknown[]; required?: unknown[]; legacy?: unknown[] }>(
    "/achievements",
  );

export const issueCertificate = (body: {
  name: string;
  zone_tokens: string[];
  exam_token: string;
  boss_token?: string;
}) => request<CertificateResult>("/certificate", postJson(body));

// Platform status
export const getPlatformStatus = () =>
  request<Record<string, unknown>>("/platform");

// Real Sarvam Voice Calls
export const getVoiceStatus = () =>
  request<VoiceStatus>("/voice/status");

export const getVoiceDisclosure = (
  scenario: string,
  level: number,
  language: Language,
) =>
  request<Record<string, unknown>>(
    `/voice/disclosure?scenario=${encodeURIComponent(scenario)}&level=${level}&language=${language}`,
  );

export const startRealCall = (body: {
  phone: string;
  consent: boolean;
  scenario: string;
  level: number;
  language: Language;
}) => request<RealCall>("/voice/calls", postJson(body));

export const getRealCall = (callId: string) =>
  request<RealCall>(`/voice/calls/${encodeURIComponent(callId)}`);

export const refreshRealCall = (callId: string) =>
  request<RealCall>(
    `/voice/calls/${encodeURIComponent(callId)}/refresh`,
    { method: "POST" },
  );

export const stopRealCall = (callId: string) =>
  request<RealCall>(
    `/voice/calls/${encodeURIComponent(callId)}/stop`,
    { method: "POST" },
  );
