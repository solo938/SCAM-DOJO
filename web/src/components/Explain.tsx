import { Mic, Square, Send } from "lucide-react";
import { useState } from "react";
import { explain } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useRecorder } from "@/hooks/useRecorder";
import type { Reason } from "@/types";

export default function Explain({ sessionId }: { sessionId: string }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Reason | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(input: string | Blob) {
    setBusy(true);
    setError("");
    setResult(null);

    try {
      setResult(await explain(sessionId, input));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const recorder = useRecorder(send);

  return (
    <Card className="space-y-4">
      <div className="space-y-1">
        <CardTitle>Explain your decision</CardTitle>
        <CardDescription>
          Why did you trust or reject the caller? Type your reasoning or explain it aloud.
        </CardDescription>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">
          Your reasoning
        </span>
        <textarea
          rows={4}
          maxLength={600}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={busy || recorder.recording}
          placeholder="I noticed the caller was creating urgency because…"
          className="w-full resize-y rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-relaxed text-white placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:opacity-60"
        />
        <span className="block text-right text-xs text-slate-500" aria-live="polite">
          {text.length}/600 characters
        </span>
      </label>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => send(text.trim())}
          disabled={busy || recorder.recording || !text.trim()}
        >
          <Send className="size-4" />
          {busy ? "Checking…" : "Check my reasoning"}
        </Button>

        <Button
          variant="glass"
          disabled={busy}
          onClick={() =>
            recorder.recording ? recorder.stop() : void recorder.start()
          }
        >
          {recorder.recording ? (
            <>
              <Square className="size-4" />
              Stop and send
            </>
          ) : (
            <>
              <Mic className="size-4" />
              Say it instead
            </>
          )}
        </Button>
      </div>

      {(error || recorder.error) && (
        <p
          className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200"
          role="alert"
        >
          {error || recorder.error}
        </p>
      )}

      {result && (
        <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4" role="status">
          <p className="text-sm italic leading-relaxed text-slate-300">
            “{result.reason}”
          </p>

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-300">
              Reasoning strength
            </span>
            <span className="text-sm font-semibold tabular-nums text-emerald-300">
              {result.score}/100
            </span>
          </div>

          <Progress value={result.score} label="Reasoning strength" />

          <p className="text-sm leading-relaxed text-slate-200">
            {result.feedback}
          </p>
        </div>
      )}
    </Card>
  );
}
