"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizCardProps {
  questions: QuizQuestion[];
}

export default function QuizCard({ questions }: QuizCardProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function selectAnswer(questionId: string, optionIndex: number) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmit() {
    setSubmitted(true);
  }

  function setShortAnswer(questionId: string, value: string) {
    if (submitted) return;
    setShortAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function handleReset() {
    setAnswers({});
    setShortAnswers({});
    setSubmitted(false);
  }

  function shortAnswerMatch(q: QuizQuestion): boolean {
    const user = (shortAnswers[q.id] ?? "").trim().toLowerCase();
    const correct = (q.options[q.correctIndex] ?? "").trim().toLowerCase();
    if (!user || !correct) return false;
    return user === correct || correct.includes(user) || user.includes(correct);
  }

  const mcqQuestions = questions.filter((q) => q.type !== "short_answer");
  const mcqAnswered = mcqQuestions.every((q) => answers[q.id] !== undefined);
  const score = submitted
    ? mcqQuestions.filter((q) => answers[q.id] === q.correctIndex).length
    : 0;
  const scoreTotal = mcqQuestions.length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4 text-primary" />
            Quiz
          </CardTitle>
          {submitted && (
            <Badge
              variant={
                scoreTotal > 0 && score === scoreTotal ? "success" : "secondary"
              }
            >
              {scoreTotal > 0 ? `${score}/${scoreTotal}` : "—"}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[500px] overflow-y-auto">
          <div className="space-y-6">
            {questions.map((q, qi) => {
              const selected = answers[q.id];
              const isCorrect = submitted && selected === q.correctIndex;
              const isWrong =
                submitted &&
                selected !== undefined &&
                selected !== q.correctIndex;

              const isShortAnswer = q.type === "short_answer";

              return (
                <div key={q.id} className="space-y-3">
                  <p className="text-sm font-medium">
                    {qi + 1}. {q.question}
                  </p>
                  {isShortAnswer ? (
                    <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 space-y-2">
                      {submitted ? (
                        <div className="space-y-2">
                          <p className="text-sm">
                            Your answer:{" "}
                            <span
                              className={cn(
                                shortAnswerMatch(q)
                                  ? "text-success font-medium"
                                  : "text-muted-foreground"
                              )}
                            >
                              {shortAnswers[q.id] || "(blank)"}
                            </span>
                          </p>
                          {!shortAnswerMatch(q) && (
                            <p className="text-sm text-success font-medium">
                              Correct: {q.options[q.correctIndex] ?? "—"}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {q.explanation}
                          </p>
                        </div>
                      ) : (
                        <Input
                          placeholder="Type your answer…"
                          value={shortAnswers[q.id] ?? ""}
                          onChange={(e) => setShortAnswer(q.id, e.target.value)}
                          disabled={submitted}
                          className="w-full"
                        />
                      )}
                    </div>
                  ) : (
                  <div className="grid gap-2">
                    {q.options.map((opt, oi) => {
                      const isSelected = selected === oi;
                      const showCorrect =
                        submitted && oi === q.correctIndex;

                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => selectAnswer(q.id, oi)}
                          disabled={submitted}
                          className={cn(
                            "flex items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors",
                            !submitted && isSelected
                              ? "border-primary bg-primary/10"
                              : "border-border hover:border-primary/30",
                            submitted && showCorrect && "border-success bg-success/10",
                            submitted && isSelected && !showCorrect && "border-destructive bg-destructive/10",
                            submitted && "cursor-default"
                          )}
                        >
                          {submitted && showCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                          )}
                          {submitted && isSelected && !showCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                          )}
                          {!submitted && (
                            <span
                              className={cn(
                                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs",
                                isSelected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-muted-foreground/30"
                              )}
                            >
                              {String.fromCharCode(65 + oi)}
                            </span>
                          )}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  )}
                  {!isShortAnswer && submitted && (isCorrect || isWrong) && (
                    <p className="text-xs text-muted-foreground pl-1">
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {!submitted ? (
            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={mcqQuestions.length > 0 && !mcqAnswered}
            >
              Check Answers
            </Button>
          ) : (
            <Button variant="outline" className="w-full" onClick={handleReset}>
              Try Again
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
