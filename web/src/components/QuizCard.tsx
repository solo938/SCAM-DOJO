import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { QUIZ } from "@/data/learn";

export default function QuizCard({
  index,
  title,
}: {
  index: number;
  title: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const item = QUIZ[index];
  const correct = picked === item.answer;

  return (
    <Card className="space-y-4">
      <CardTitle>{title}</CardTitle>
      <CardDescription>{item.q}</CardDescription>

      <div className="grid gap-2" role="group" aria-label="Answer options">
        {item.options.map((option, i) => {
          const isAnswer = i === item.answer;
          const isPicked = i === picked;

          return (
            <Button
              key={option}
              type="button"
              variant="glass"
              onClick={() => setPicked(i)}
              disabled={picked !== null}
              aria-pressed={isPicked}
              className={`h-auto min-h-11 justify-start whitespace-normal py-3 text-left disabled:opacity-100 ${
                picked !== null && isAnswer
                  ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-100"
                  : isPicked
                    ? "border-red-400/60 bg-red-500/10 text-red-100"
                    : ""
              }`}
            >
              {option}
            </Button>
          );
        })}
      </div>

      {picked !== null && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
            correct
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
              : "border-amber-400/30 bg-amber-500/10 text-amber-100"
          }`}
        >
          {correct ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <p>
            <strong>{correct ? "Correct! " : "Not quite. "}</strong>
            {item.why}
          </p>
        </div>
      )}
    </Card>
  );
}
