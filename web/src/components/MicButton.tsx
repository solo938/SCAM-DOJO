import { Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  recording: boolean;
  disabled: boolean;
  label: string;
  onStart: () => void;
  onStop: () => void;
}

export default function MicButton({ recording, disabled, label, onStart, onStop }: Props) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        aria-label={recording ? "Release to send" : label}
        disabled={disabled}
        className={cn("grid size-24 cursor-pointer touch-none place-items-center rounded-full border border-white/20 bg-linear-to-b from-rose-600 to-red-900 text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.3),0_0_45px_-5px_rgb(225_29_72/0.7)] select-none disabled:cursor-default disabled:opacity-40",
          recording && "animate-pulse ring-8 ring-red-500/30")}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          onStart();
        }}
        onPointerUp={onStop}
        onPointerCancel={onStop}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            onStart();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") onStop();
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Mic className="size-9" />
      </button>
      <span className="text-sm text-zinc-400">{recording ? "Release to send" : label}</span>
    </div>
  );
}
