import { useCallback, useEffect, useRef, useState } from "react";

// The speech endpoint accepts clips up to 30 s.
const MAX_MS = 29_000;
const MIN_MS = 400;
const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

export function useRecorder(onClip: (clip: Blob) => void) {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const held = useRef(false);
  const timer = useRef<number>(0);
  const callback = useRef(onClip);
  callback.current = onClip;

  const stop = useCallback(() => {
    held.current = false;
    window.clearTimeout(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    setRecording(false);
  }, []);

  const start = useCallback(async () => {
    if (held.current) return;
    held.current = true;
    setError("");
    try {
      stream.current ??= await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      held.current = false;
      setError("Allow microphone access to reply. It needs HTTPS or localhost.");
      return;
    }
    // The button may have been released while the permission prompt was open.
    if (!held.current) return;

    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    const media = new MediaRecorder(stream.current, mimeType ? { mimeType } : {});
    const parts: Blob[] = [];
    const startedAt = Date.now();
    media.ondataavailable = (e) => parts.push(e.data);
    media.onstop = () => {
      if (!stream.current) return; // the screen was left
      if (Date.now() - startedAt < MIN_MS) {
        setError("Hold the button while you speak.");
        return;
      }
      callback.current(new Blob(parts, { type: media.mimeType }));
    };
    recorder.current = media;
    media.start();
    setRecording(true);
    timer.current = window.setTimeout(stop, MAX_MS);
  }, [stop]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      held.current = false;
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = null;
    },
    [],
  );

  return { recording, error, start, stop };
}
