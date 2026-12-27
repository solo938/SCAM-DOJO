import { useState } from "react";
import QuizCard from "@/components/QuizCard";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { LIBRARY, QUIZ, RESPONSE_STEPS } from "@/data/learn";

const TABS = ["Scam library", "What would you do?", "If it happens"] as const;

export default function Learn() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Scam library");
  const [question, setQuestion] = useState(0);
  return (
    <>
      <h1 className="text-2xl font-semibold text-white">Learn</h1>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "Scam library" && (
        <div className="grid gap-4 md:grid-cols-2">
          {LIBRARY.map((item) => (
            <Card key={item.title} className="space-y-2">
              <CardTitle>{item.title}</CardTitle>
              <ul className="list-disc pl-5 text-sm">
                {item.signs.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <CardDescription>{item.why}</CardDescription>
              <p className="text-sm text-rose-200">{item.do}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === "What would you do?" && (
        <>
          <QuizCard key={question} index={question} title={`Question ${question + 1} of ${QUIZ.length}`} />
          <Button variant="glass" onClick={() => setQuestion((question + 1) % QUIZ.length)}>
            Next question
          </Button>
        </>
      )}

      {tab === "If it happens" && (
        <Card>
          <ol className="list-decimal space-y-3 pl-5">
            {RESPONSE_STEPS.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </Card>
      )}
    </>
  );
}
