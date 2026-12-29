import { lazy, Suspense, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { endCall, getCatalog, startCall } from "@/api";
import AppShell, { type PageId } from "@/components/AppShell";
import Auth from "@/components/Auth";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { loadAttempts, recommendedLevel, saveAttempts } from "@/lib/profile";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { loadCloudAttempts, saveCloudAttempts } from "@/lib/progressCloud";
const Call = lazy(() => import("@/screens/Call"));
const Dashboard = lazy(() => import("@/screens/Dashboard"));
const Home = lazy(() => import("@/screens/Home"));
const Learn = lazy(() => import("@/screens/Learn"));
const LiveCallArena = lazy(() => import("@/screens/LiveCallArena"));
const Progress = lazy(() => import("@/screens/Progress"));
const UltimateTrack = lazy(() => import("@/screens/UltimateTrack"));
const Sensei = lazy(() => import("@/screens/Sensei"));
const DocumentAnalyzer = lazy(() => import("@/screens/DocumentAnalyzer"));
const FinalExam = lazy(() => import("@/screens/FinalExam"));
const Achievements = lazy(() => import("@/screens/Achievements"));
const Scorecard = lazy(() => import("@/screens/Scorecard"));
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
    scenario: "bank_kyc",
    language: "hi-IN",
    level: recommendedLevel(loadAttempts()),
    confidence: 3,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [progressReady, setProgressReady] = useState(false);
  const [zoneTokens, setZoneTokens] = useState<Record<number, string>>({});
  const [bossToken, setBossToken] = useState<string | null>(null);
  const player = useAudioPlayer();

  // Restore the Supabase session and listen for login/logout.
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setError(error.message);
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setAuthReady(true);
      },
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load this user's cloud progress. Import local progress if no cloud record exists.
  useEffect(() => {
    let active = true;
    setProgressReady(false);
    setError("");

    if (!user) {
      setAttempts([]);
      setProgressReady(true);
      return () => { active = false; };
    }

    loadCloudAttempts(user)
      .then(async (cloudAttempts) => {
        if (!active) return;

        if (cloudAttempts === null) {
          const localAttempts = loadAttempts();
          setAttempts(localAttempts);

          if (localAttempts.length > 0) {
            await saveCloudAttempts(user, localAttempts);
          }
        } else {
          setAttempts(cloudAttempts);
          saveAttempts(cloudAttempts);
        }
      })
      .catch((e: Error) => {
        if (active) setError(`Could not load cloud progress: ${e.message}`);
      })
      .finally(() => {
        if (active) setProgressReady(true);
      });

    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    getCatalog()
      .then((data) => {
        setCatalog(data);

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

      if (card.turns > 0) {
        const next = [...attempts, {
          at: new Date().toISOString(),
          scenario: choice.scenario,
          language: choice.language,
          level: choice.level,
          confidence: choice.confidence,
          score: card.score,
          skills: card.skills,
        }];

        setAttempts(next);
        saveAttempts(next);

        try {
          if (user) await saveCloudAttempts(user, next);
        } catch (syncError) {
          setError(`Call completed, but cloud progress could not be saved: ${(syncError as Error).message}`);
        }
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
    if (page === "train") {
      setChoice((old) => ({ ...old, level: recommendedLevel(attempts) }));
    }
    setView({ name: page });
  }

  function practise(scenario: string, level: number) {
    setChoice((old) => ({ ...old, scenario, level }));
    setView({ name: "train" });
  }

  async function resetProgress() {
    if (!user) return;

    setError("");
    try {
      await saveCloudAttempts(user, []);
      setAttempts([]);
      saveAttempts([]);
    } catch (e) {
      setError(`Could not reset cloud progress: ${(e as Error).message}`);
    }
  }

  async function logout() {
    player.stop();
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
  }

  if (!supabaseConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-center text-red-300">
          Supabase is not configured. Check web/.env.local and restart the Vite server.
        </p>
      </main>
    );
  }

  if (!authReady) {
    return <main className="p-8 text-center text-white">Restoring your session…</main>;
  }

  if (!user) return <Auth />;

  if (!progressReady) {
    return <main className="p-8 text-center text-white">Loading your learning progress…</main>;
  }

  const training = view.name === "call" || view.name === "score";

  return (
    <AppShell
      page={training ? "train" : (view.name as PageId)}
      onNavigate={go}
      inCall={view.name === "call"}
    >
      <div className="flex flex-wrap items-center justify-end gap-3 text-sm text-zinc-400">
        <span>{user.email}</span>
        <button
          onClick={logout}
          className="rounded-lg border border-white/10 px-3 py-2 text-zinc-300 hover:bg-white/10"
        >
          Log out
        </button>
      </div>

      {error && (
        <p className="glass rounded-xl p-3 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}

      {!catalog && !error && <p>Loading…</p>}

      <Suspense
        fallback={
          <div
            className="flex min-h-48 items-center justify-center text-sm text-slate-400"
            role="status"
          >
            Loading screen…
          </div>
        }
      >
        {catalog && view.name === "dashboard" && (
          <Dashboard catalog={catalog} attempts={attempts} onPractise={practise} />
        )}
        {catalog && view.name === "train" && (
          <Home
            catalog={catalog}
            choice={choice}
            recommended={recommendedLevel(attempts)}
            onChange={setChoice}
            onStart={begin}
            busy={busy}
          />
        )}
        {view.name === "call" && (
          <Call
            call={view.call}
            canRomanize={choice.language !== "en-IN"}
            player={player}
            finishing={busy}
            onFinish={() => finish(view.call.session_id)}
            onLeave={() => go("train")}
          />
        )}
        {view.name === "score" && (
          <Scorecard
            card={view.card}
            sessionId={view.sessionId}
            onRetry={begin}
            onHome={() => go("dashboard")}
            busy={busy}
          />
        )}
        {view.name === "sensei" && <Sensei />}
        {view.name === "document-analyzer" && <DocumentAnalyzer />}
        {view.name === "final-exam" && (
          <FinalExam
            zoneTokens={Object.values(zoneTokens)}
            bossToken={bossToken ?? undefined}
          />
        )}
        {view.name === "achievements" && <Achievements onNavigate={go} />}
        {view.name === "ultimate-track" && (
          <UltimateTrack
            language={
              choice.language === "hi-IN" || choice.language === "ta-IN"
                ? choice.language
                : "en-IN"
            }
            onPassed={(result) => {
              if (result.zone_token) {
                setZoneTokens((previous) => ({
                  ...previous,
                  [result.zone_id]: result.zone_token!,
                }));
              }
              if (result.boss_token) setBossToken(result.boss_token);
            }}
          />
        )}
        {view.name === "learn" && <Learn />}
        {view.name === "live-call" && <LiveCallArena />}
        {catalog && view.name === "progress" && (
          <Progress
            catalog={catalog}
            attempts={attempts}
            language={
              choice.language === "hi-IN" || choice.language === "ta-IN"
                ? choice.language
                : "en-IN"
            }
            onPractise={practise}
            onReset={() => { void resetProgress(); }}
          />
        )}
      </Suspense>
    </AppShell>
  );
}
