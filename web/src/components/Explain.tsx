import { Mic, Square } from "lucide-react";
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
    <Card className="space-y-3">
      <CardTitle>Explain your decision</CardTitle>
      <CardDescription>Why did you trust or reject the caller? Type it or say it.</CardDescription>
      <label className="block">
        <span className="sr-only">Your reason</span>
        <textarea rows={3} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => send(text)} disabled={busy || !text.trim()}>
          {busy ? "Checking…" : "Check my reasoning"}
        </Button>
        <Button variant="glass" disabled={busy}
          onClick={() => (recorder.recording ? recorder.stop() : void recorder.start())}>
          {recorder.recording ? <><Square /> Stop and send</> : <><Mic /> Say it instead</>}
        </Button>
      </div>
      {(error || recorder.error) && (
        <p className="text-sm text-red-300" role="alert">{error || recorder.error}</p>
      )}
      {result && (
        <div className="space-y-2" role="status">
          <p className="text-sm text-zinc-400">“{result.reason}”</p>
          <p className="text-sm">Reasoning strength: {result.score}/100</p>
          <Progress value={result.score} label="Reasoning strength" />
          <p className="text-sm">{result.feedback}</p>
        </div>
      )}
    </Card>
  );
}
