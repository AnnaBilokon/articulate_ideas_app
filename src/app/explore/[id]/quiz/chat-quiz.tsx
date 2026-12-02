"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Loader2, PartyPopper, RotateCcw, Repeat } from "lucide-react";
import { RecallSession, ScoreSummary } from "@/components/recall-session";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// The quiz itself: the shared one-question-at-a-time session, graded by the
// chat's own route and saving nothing. At the end, the questions you missed
// or half-knew can join your reviews in one tap, if they aren't in yet.

type QuizQuestion = { id: string; text: string; inReviews: boolean };

export function ChatQuiz({ explorationId, questions }: { explorationId: string; questions: QuizQuestion[] }) {
  // A new key starts the quiz again from the first question.
  const [round, setRound] = useState(0);

  return (
    <RecallSession
      key={round}
      mode="quiz"
      questions={questions.map(({ id, text }) => ({ id, text }))}
      gradeUrl={(id) => `/api/explore/${explorationId}/quiz/${id}`}
      renderEnd={({ firstTries }) => {
        const shaky = firstTries
          .filter((t) => t.score <= 3)
          .map((t) => questions.find((q) => q.id === t.question.id))
          .filter((q): q is QuizQuestion => Boolean(q) && !q!.inReviews);
        return (
          <Card className="bg-success-soft/50 ring-success/25">
            <CardContent className="flex flex-col items-center gap-4 py-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-success text-white">
                <PartyPopper className="size-6" />
              </span>
              <div className="text-lg font-semibold">Quiz done</div>
              <ScoreSummary firstTries={firstTries} />
              {shaky.length > 0 && <AddShaky explorationId={explorationId} questions={shaky} />}
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Button variant="outline" onClick={() => setRound((r) => r + 1)}>
                  <RotateCcw className="size-4" /> Quiz again
                </Button>
                <Link href={`/explore/${explorationId}`} className={buttonVariants()}>
                  Back to the chat <ArrowRight className="size-4" />
                </Link>
              </div>
            </CardContent>
          </Card>
        );
      }}
    />
  );
}

/** "Add the ones you missed to my reviews": they come back from tomorrow. */
function AddShaky({ explorationId, questions }: { explorationId: string; questions: QuizQuestion[] }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setState("busy");
    setError(null);
    try {
      const response = await fetch(`/api/explore/${explorationId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ picks: questions.map((q) => Number(q.id)) }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(body?.error ?? "Something went wrong. Try again.");
      setState("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p className="flex items-center gap-1.5 text-sm font-medium text-success-foreground">
        <Check className="size-4" /> Added to your reviews. They come back from tomorrow.
      </p>
    );
  }
  return (
    <div className="flex max-w-md flex-col items-center gap-2">
      <p className="text-sm text-muted-foreground">
        {questions.length === 1 ? "One question wasn't solid yet" : `${questions.length} questions weren't solid yet`}{" "}
        and {questions.length === 1 ? "isn't" : "aren't"} in your reviews.
      </p>
      <Button onClick={add} disabled={state === "busy"}>
        {state === "busy" ? <Loader2 className="size-4 animate-spin" /> : <Repeat className="size-4" />}
        Add {questions.length === 1 ? "it" : "them"} to my reviews
      </Button>
      {error && (
        <p className="text-sm text-coral-foreground" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
