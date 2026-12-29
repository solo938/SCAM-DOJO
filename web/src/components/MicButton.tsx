import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  recording: boolean;
  disabled: boolean;
  label: string;
  onStart: () => void;
  onStop: () => void;
}

export default function MicButton({
  recording,
  disabled,
  label,
  onStart,
  onStop,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        aria-label={recording ? "Release to send recording" : label}
        aria-pressed={recording}
        aria-describedby="mic-button-hint"
        disabled={disabled}
        className={cn(
          "grid size-20 touch-none select-none place-items-center rounded-full border border-white/20 bg-linear-to-b from-emerald-600 to-emerald-900 text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.2),0_0_35px_-8px_rgb(16_185_129/0.5)] transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:size-24",
          recording &&
            "animate-pulse border-emerald-300 ring-4 ring-emerald-400/30",
        )}
        onPointerDown={(event) => {
          if (event.button !== 0 || disabled || recording) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          onStart();
        }}
        onPointerUp={() => {
          if (recording) onStop();
        }}
        onPointerCancel={() => {
          if (recording) onStop();
        }}
        onKeyDown={(event) => {
          if (
            (event.key === " " || event.key === "Enter") &&
            !event.repeat &&
            !recording &&
            !disabled
          ) {
            event.preventDefault();
            onStart();
          }
        }}
        onKeyUp={(event) => {
          if (
            (event.key === " " || event.key === "Enter") &&
            recording
          ) {
            event.preventDefault();
            onStop();
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
      >
        {recording ? (
          <MicOff className="size-8" aria-hidden="true" />
        ) : (
          <Mic className="size-8" aria-hidden="true" />
        )}
      </button>

      <span
        id="mic-button-hint"
        className="text-center text-sm text-slate-400"
        aria-live="polite"
      >
        {recording ? "Recording — release to send" : label}
      </span>
    </div>
  );
}
