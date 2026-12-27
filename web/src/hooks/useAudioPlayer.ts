import { useCallback, useRef, useState } from "react";

// A tiny silent WAV. Playing it inside a tap lets phones play later replies.
const SILENCE =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

export function useAudioPlayer() {
  const audio = useRef(new Audio());
  const run = useRef(0);
  const [playing, setPlaying] = useState(false);

  const unlock = useCallback(() => {
    audio.current.src = SILENCE;
    audio.current.play().catch(() => {});
  }, []);

  const stop = useCallback(() => {
    run.current += 1;
    audio.current.pause();
    setPlaying(false);
  }, []);

  /** Play base64 WAV clips one after another. */
  const play = useCallback(async (...clips: string[]) => {
    const current = ++run.current;
    setPlaying(true);
    for (const clip of clips) {
      if (current !== run.current) return;
      const element = audio.current;
      element.src = `data:audio/wav;base64,${clip}`;
      await new Promise<void>((resolve) => {
        element.onended = element.onerror = element.onpause = () => resolve();
        element.play().catch(() => resolve());
      });
    }
    if (current === run.current) setPlaying(false);
  }, []);

  return { playing, play, stop, unlock };
}
