import type { Catalog, Choice, Reason, Scorecard, StartResponse, TurnResponse } from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new Error(detail ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const getCatalog = () => request<Catalog>("/scenarios");

export const startCall = ({ scenario, language, level }: Choice) =>
  request<StartResponse>("/sessions", json({ scenario, language, level }));

export function sendTurn(sessionId: string, clip: Blob) {
  const form = new FormData();
  form.append("audio", clip, "reply");
  return request<TurnResponse>(`/sessions/${sessionId}/turns`, { method: "POST", body: form });
}

export const endCall = (sessionId: string) =>
  request<Scorecard>(`/sessions/${sessionId}/end`, { method: "POST" });

export const romanize = (sessionId: string, line: number) =>
  request<{ text: string }>(`/sessions/${sessionId}/romanize`, json({ line }));

export function explain(sessionId: string, input: string | Blob) {
  const form = new FormData();
  if (typeof input === "string") form.append("text", input);
  else form.append("audio", input, "reason");
  return request<Reason>(`/sessions/${sessionId}/reason`, { method: "POST", body: form });
}
