export interface Language { code: string; name: string }
export interface Scenario { id: string; title: string; category: string; description: string }
export interface Level { id: number; name: string; description: string; max_turns: number }
export interface Catalog { scenarios: Scenario[]; languages: Language[]; levels: Level[] }
export interface Choice { scenario: string; language: string; level: number; confidence: number }
export interface StartResponse {
  session_id: string;
  caller_text: string;
  audio: string;
  warning_text: string;
  warning_audio: string;
  max_turns: number;
}
export interface TurnResponse {
  transcript: string;
  label: string;
  probability: number;
  wavering: number;
  caller_text: string;
  audio: string;
  turn: number;
  ended: boolean;
}
export interface Mistake {
  turn: number;
  said: string;
  label: string;
  tactic: string;
  tactic_name: string;
  tactic_explanation: string;
  psychology: string;
  better_reply: string;
}
export interface Segment { text: string; tactic: string | null; tactic_name: string | null }
export interface ReplayLine { who: "caller" | "you"; segments: Segment[]; label: string | null }
export type SkillId = "detection" | "urgency" | "impersonation" | "secrets" | "verification";
export type Skills = Record<SkillId, number | null>;
export interface Scorecard {
  score: number;
  verdict: string;
  advice: string;
  mistakes: Mistake[];
  skills: Skills;
  replay: ReplayLine[];
  turns: number;
}
export interface Reason { reason: string; score: number; feedback: string }
export interface Line { who: "caller" | "you"; text: string; label?: string }
export interface Attempt {
  at: string;
  scenario: string;
  language: string;
  level: number;
  score: number;
  confidence: number;
  skills: Skills;
}
