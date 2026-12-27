import { PhoneOff } from "lucide-react";
import { useState } from "react";
import { sendTurn } from "@/api";
import MicButton from "@/components/MicButton";
import Transcript from "@/components/Transcript";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useRecorder } from "@/hooks/useRecorder";
import { cn } from "@/lib/utils";
import type { Line, StartResponse } from "@/types";

interface Props {
  call: StartResponse;
  canRomanize: boolean;
  player: ReturnType<typeof useAudioPlayer>;
  finishing: boolean;
  onFinish: () => void;
  onLeave: () => void;
}

export default function Call({ call, canRomanize, player, finishing, onFinish, onLeave }: Props) {
  const [lines, setLines] = useState<Line[]>([{ who: "caller", text: call.caller_text }]);
  const [turn, setTurn] = useState(0);
  const [wavering, setWavering] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(clip: Blob) {
    setSending(true);
    setError("");
    try {
      const result = await sendTurn(call.session_id, clip);
      setLines((old) => [
        ...old,
        { who: "you", text: result.transcript, label: result.label },
        { who: "caller", text: result.caller_text },
      ]);
      setTurn(result.turn);
      setWavering(result.wavering);
      setEnded(result.ended);
      void player.play(result.audio);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  const recorder = useRecorder(submit);

  return (
    <>
      <Card className="flex flex-wrap items-center gap-4">
        <div className={cn("size-12 rounded-full bg-radial from-rose-400 to-red-950",
          player.playing && "animate-pulse shadow-[0_0_30px_rgb(225_29_72/0.8)]")} aria-hidden />
        <div className="min-w-48 flex-1">
          <p className="font-medium text-white">Unknown caller</p>
          <p className="text-xs text-amber-200/80">{call.warning_text}</p>
        </div>
        <Badge>Reply {Math.min(turn + 1, call.max_turns)} of {call.max_turns}</Badge>
        {wavering !== null && <Badge>Hesitation {Math.round(wavering * 100)}%</Badge>}
      </Card>

      <Transcript lines={lines} sessionId={call.session_id} canRomanize={canRomanize} />
      {(error || recorder.error) && (
        <p className="text-sm text-red-300" role="alert">{error || recorder.error}</p>
      )}

      {!ended && (
        <MicButton recording={recorder.recording} disabled={sending || finishing}
          label={sending ? "Listening to your reply…" : "Hold to talk"}
          onStart={() => { player.stop(); void recorder.start(); }}
          onStop={recorder.stop} />
      )}

      <div className="flex flex-wrap justify-center gap-2">
        <Button variant={ended ? "default" : "glass"} onClick={onFinish} disabled={finishing || sending}>
          {finishing ? "Analysing your call…" : ended ? "See my scorecard" : "Stop and score"}
        </Button>
        <Button variant="ghost" onClick={onLeave} disabled={finishing}>
          <PhoneOff /> Leave call
        </Button>
      </div>
    </>
  );
}
