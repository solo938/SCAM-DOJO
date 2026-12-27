import { PhoneCall } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Catalog, Choice } from "@/types";

interface Props {
  catalog: Catalog;
  choice: Choice;
  recommended: number;
  onChange: (choice: Choice) => void;
  onStart: () => void;
  busy: boolean;
}

const picked = "ring-2 ring-red-500/70 bg-red-950/40";

export default function Home({ catalog, choice, recommended, onChange, onStart, busy }: Props) {
  return (
    <>
      <h1 className="text-2xl font-semibold text-white">Choose a challenge</h1>

      <fieldset className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="sr-only">Scenario</legend>
        {catalog.scenarios.map((s) => (
          <label key={s.id}>
            <input type="radio" name="scenario" className="peer sr-only" checked={choice.scenario === s.id}
              onChange={() => onChange({ ...choice, scenario: s.id })} />
            <Card className={cn("h-full cursor-pointer space-y-2 peer-focus-visible:outline-2 peer-focus-visible:outline-red-400",
              choice.scenario === s.id && picked)}>
              <Badge>{s.category}</Badge>
              <CardTitle>{s.title}</CardTitle>
              <CardDescription>{s.description}</CardDescription>
            </Card>
          </label>
        ))}
      </fieldset>

      <Card className="space-y-4">
        <div>
          <p className="mb-2 text-sm text-zinc-400">Difficulty</p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {catalog.levels.map((l) => (
              <button key={l.id} onClick={() => onChange({ ...choice, level: l.id })}
                aria-pressed={choice.level === l.id}
                className={cn("glass cursor-pointer rounded-xl p-3 text-left", choice.level === l.id && picked)}>
                <span className="block text-sm font-medium text-white">{l.name}</span>
                <span className="block text-xs text-zinc-400">{l.description}</span>
                {recommended === l.id && <Badge className="mt-2">Recommended</Badge>}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-zinc-400">
            Language
            <select className="mt-1" value={choice.language}
              onChange={(e) => onChange({ ...choice, language: e.target.value })}>
              {catalog.languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
          <label className="text-sm text-zinc-400">
            How confident are you? {choice.confidence}/5
            <input type="range" min={1} max={5} value={choice.confidence}
              className="mt-4 block w-full accent-rose-600"
              onChange={(e) => onChange({ ...choice, confidence: Number(e.target.value) })} />
          </label>
        </div>
      </Card>

      <p className="text-xs text-zinc-500">
        Never say a real OTP, PIN or account number. Your audio is sent to Sarvam for
        transcription before anything can be masked. This app does not save it.
      </p>
      <Button size="lg" onClick={onStart} disabled={busy}>
        <PhoneCall /> {busy ? "Calling…" : "Start practice call"}
      </Button>
    </>
  );
}
