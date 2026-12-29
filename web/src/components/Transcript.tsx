import { useEffect, useRef, useState } from "react";
import { Languages, Loader2 } from "lucide-react";
import { romanize } from "@/api";
import { cn } from "@/lib/utils";
import type { Line } from "@/types";

export default function Transcript({
  lines,
  sessionId,
  canRomanize,
}: {
  lines: Line[];
  sessionId: string;
  canRomanize: boolean;
}) {
  const end = useRef<HTMLLIElement>(null);
  const [latin, setLatin] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState<number | null>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  async function show(index: number, callerLine: number) {
    if (loading !== null) return;

    setLoading(index);

    try {
      const { text } = await romanize(sessionId, callerLine);
      setLatin((old) => ({ ...old, [index]: text }));
    } catch {
      setLatin((old) => ({
        ...old,
        [index]: "Could not convert this line. Please try again.",
      }));
    } finally {
      setLoading(null);
    }
  }

  let callerCount = 0;

  return (
    <ul
      className="max-h-[42vh] space-y-3 overflow-y-auto pr-1"
      aria-label="Conversation transcript"
      aria-live="polite"
      aria-relevant="additions"
    >
      {lines.map((line, i) => {
        const callerLine = line.who === "caller" ? callerCount++ : -1;
        const isYou = line.who === "you";

        return (
          <li
            key={i}
            ref={i === lines.length - 1 ? end : undefined}
            className={cn(
              "glass max-w-[90%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[85%]",
              isYou &&
                "ml-auto border-emerald-400/20 bg-emerald-500/10",
            )}
          >
            <small className="mb-1 block text-xs font-medium text-slate-400">
              {isYou ? "You" : "AI caller"}
              {line.label && ` · ${line.label}`}
            </small>

            <p className="whitespace-pre-wrap text-slate-100">
              {line.text}
            </p>

            {latin[i] && (
              <p className="mt-2 border-t border-white/10 pt-2 text-sm text-slate-400">
                {latin[i]}
              </p>
            )}

            {canRomanize && callerLine >= 0 && !latin[i] && (
              <button
                type="button"
                onClick={() => show(i, callerLine)}
                disabled={loading !== null}
                aria-label={`Convert message ${i + 1} to English letters`}
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg text-xs font-medium text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-wait disabled:opacity-60"
              >
                {loading === i ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Languages className="size-4" />
                )}
                {loading === i ? "Converting…" : "Show in English letters"}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
