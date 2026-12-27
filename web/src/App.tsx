import { useEffect, useState } from "react";
import { endCall, getCatalog, startCall } from "@/api";
import AppShell, { type PageId } from "@/components/AppShell";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { loadAttempts, recommendedLevel, saveAttempts } from "@/lib/profile";
import Call from "@/screens/Call";
import Dashboard from "@/screens/Dashboard";
import Home from "@/screens/Home";
import Learn from "@/screens/Learn";
import Progress from "@/screens/Progress";
import Scorecard from "@/screens/Scorecard";
import type { Attempt, Catalog, Choice, Scorecard as Card, StartResponse } from "@/types";

type View =
  | { name: PageId }
  | { name: "call"; call: StartResponse }
  | { name: "score"; card: Card; sessionId: string };

export default function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [view, setView] = useState<View>({ name: "dashboard" });
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [choice, setChoice] = useState<Choice>({
    scenario: "bank_kyc", language: "hi-IN", level: recommendedLevel(loadAttempts()), confidence: 3,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const player = useAudioPlayer();

  useEffect(() => {
    getCatalog()
      .then((data) => {
        setCatalog(data);
        // A family challenge link preselects the scam. Unknown values are ignored.
        const query = new URLSearchParams(location.search);
        const scenario = data.scenarios.find((s) => s.id === query.get("scenario"));
        if (!scenario) return;
        const language = data.languages.find((l) => l.code === query.get("language"));
        const level = data.levels.find((l) => l.id === Number(query.get("level")));
        setChoice((old) => ({
          ...old,
          scenario: scenario.id,
          language: language?.code ?? old.language,
          level: level?.id ?? old.level,
        }));
        setView({ name: "train" });
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  async function begin() {
    player.unlock();
    setBusy(true);
    setError("");
    try {
      const call = await startCall(choice);
      setView({ name: "call", call });
      void player.play(call.warning_audio, call.audio);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function finish(sessionId: string) {
    player.stop();
    setBusy(true);
    setError("");
    try {
      const card = await endCall(sessionId);
      // A call with no replies teaches the profile nothing.
      if (card.turns > 0) {
        const next = [...attempts, {
          at: new Date().toISOString(), scenario: choice.scenario, language: choice.language,
          level: choice.level, confidence: choice.confidence, score: card.score, skills: card.skills,
        }];
        setAttempts(next);
        saveAttempts(next);
      }
      setView({ name: "score", card, sessionId });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function go(page: PageId) {
    player.stop();
    setError("");
    if (page === "train") setChoice((old) => ({ ...old, level: recommendedLevel(attempts) }));
    setView({ name: page });
  }

  function practise(scenario: string, level: number) {
    setChoice((old) => ({ ...old, scenario, level }));
    setView({ name: "train" });
  }

  const training = view.name === "call" || view.name === "score";
  return (
    <AppShell page={training ? "train" : (view.name as PageId)} onNavigate={go}
      inCall={view.name === "call"}>
      {error && <p className="glass rounded-xl p-3 text-sm text-red-300" role="alert">{error}</p>}
      {!catalog && !error && <p>Loading…</p>}
      {catalog && view.name === "dashboard" && (
        <Dashboard catalog={catalog} attempts={attempts} onPractise={practise} />
      )}
      {catalog && view.name === "train" && (
        <Home catalog={catalog} choice={choice} recommended={recommendedLevel(attempts)}
          onChange={setChoice} onStart={begin} busy={busy} />
      )}
      {view.name === "call" && (
        <Call call={view.call} canRomanize={choice.language !== "en-IN"} player={player}
          finishing={busy} onFinish={() => finish(view.call.session_id)}
          onLeave={() => go("train")} />
      )}
      {view.name === "score" && (
        <Scorecard card={view.card} sessionId={view.sessionId} onRetry={begin}
          onHome={() => go("dashboard")} busy={busy} />
      )}
      {view.name === "learn" && <Learn />}
      {catalog && view.name === "progress" && (
        <Progress catalog={catalog} attempts={attempts} language={choice.language}
          onPractise={practise} onReset={() => { setAttempts([]); saveAttempts([]); }} />
      )}
    </AppShell>
  );
}
