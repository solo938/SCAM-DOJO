import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { QUIZ } from "@/data/learn";

export default function QuizCard({ index, title }: { index: number; title: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const item = QUIZ[index];
  return (
    <Card className="space-y-3">
      <CardTitle>{title}</CardTitle>
      <CardDescription>{item.q}</CardDescription>
      <div className="grid gap-2">
        {item.options.map((option, i) => (
          <Button key={option} variant="glass" onClick={() => setPicked(i)} disabled={picked !== null}
            className={`h-auto justify-start py-2 text-left disabled:opacity-100 ${
              picked !== null && i === item.answer ? "border-emerald-400/70"
                : picked === i ? "border-red-500" : ""}`}>
            {option}
          </Button>
        ))}
      </div>
      {picked !== null && (
        <p className="text-sm" role="status">
          {picked === item.answer ? "Correct. " : "Not quite. "}{item.why}
        </p>
      )}
    </Card>
  );
}
