import { useEffect, useRef, useState } from "react";
import { romanize } from "@/api";
import { cn } from "@/lib/utils";
import type { Line } from "@/types";

export default function Transcript({ lines, sessionId, canRomanize }: {
  lines: Line[]; sessionId: string; canRomanize: boolean;
}) {
  const end = useRef<HTMLLIElement>(null);
  const [latin, setLatin] = useState<Record<number, string>>({});

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would
    // treat a returned value as a cleanup function.
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  async function show(index: number, callerLine: number) {
    try {
      const { text } = await romanize(sessionId, callerLine);
      setLatin((old) => ({ ...old, [index]: text }));
    } catch {
      setLatin((old) => ({ ...old, [index]: "Could not convert this line." }));
    }
  }

  let callerCount = 0;
  return (
    <ul className="max-h-[42vh] space-y-2 overflow-y-auto pr-1" aria-live="polite">
      {lines.map((line, i) => {
        const callerLine = line.who === "caller" ? callerCount++ : -1;
        return (
          <li key={i} ref={i === lines.length - 1 ? end : undefined}
            className={cn("glass max-w-[85%] rounded-2xl px-4 py-3",
              line.who === "you" && "ml-auto bg-red-900/30")}>
            <small className="block text-xs text-zinc-500">
              {line.who === "caller" ? "AI caller" : "You"}
              {line.label && ` · ${line.label}`}
            </small>
            {line.text}
            {latin[i] && <p className="mt-1 text-sm text-zinc-400">{latin[i]}</p>}
            {canRomanize && callerLine >= 0 && !latin[i] && (
              <button onClick={() => show(i, callerLine)}
                className="mt-1 block cursor-pointer text-xs text-rose-300 underline">
                Show in English letters
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
