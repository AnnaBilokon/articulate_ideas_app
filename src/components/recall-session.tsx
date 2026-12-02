"use client";

import { useState } from "react";
import { ArrowRight, CalendarClock, Check, CircleDashed, Loader2, Plus } from "lucide-react";
import type { GradeResponse } from "@/app/api/questions/[id]/grade/route";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatDue } from "@/lib/schedule";
import { cn } from "@/lib/utils";

// One recall question at a time: answer from memory (or "I don't know"), then
// see what you got and what it needed. A miss isn't asked again in the same
// session; the schedule brings it back tomorrow. Used by the quiz, reviews and
// word practice, which differ only in where the questions come from and what
// the end screen shows.

// href: where the question came from (a topic card, a quick fact, a chat).
// hint: a reminder of where it came from, shown on request (a chat's note or a quick fact).
export type SessionQuestion = { id: string; text: string; topicId?: string; topicTitle?: string; href?: string; hint?: string };
export type FirstTry = { question: SessionQuestion; attemptId: string; score: number };
type Phase = "answer" | "grading" | "feedback";

export function scoreTone(score: number) {
  if (score >= 4) return "bg-success-soft text-success-foreground";
  if (score === 3) return "bg-sunflower-soft text-sunflower-foreground";
  return "bg-coral-soft text-coral-foreground";
}

/** The 0-5 grade in words: 4-5 got it, 3 partly, 0-2 missed. */
export function scoreWord(score: number) {
  return score >= 4 ? "Got it" : score === 3 ? "Partly" : "Missed";
}

const finishLabels = { quiz: "Finish quiz", review: "Finish review", practice: "Finish practice" };

export function RecallSession<Summary>({
  mode,
  questions,
  gradeUrl = (id) => `/api/questions/${id}/grade`,
  finishUrl,
  renderEnd,
}: {
  mode: "quiz" | "review" | "practice";
  questions: SessionQuestion[];
  // Where each answer is graded; recall questions by default.
  gradeUrl?: (questionId: string) => string;
  // Called once at the end with the first-try attempt ids; its JSON is the
  // summary. Practice that saves nothing has none.
  finishUrl?: string;
  renderEnd: (end: { firstTries: FirstTry[]; summary: Summary | null; finishing: boolean }) => React.ReactNode;
}) {
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState<Phase>("answer");
  const [answer, setAnswer] = useState("");
  // When the question was shown, on the same clock as click timestamps.
  const [startedAt, setStartedAt] = useState(() => (typeof performance === "undefined" ? 0 : performance.now()));
  const [graded, setGraded] = useState<GradeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [firstTries, setFirstTries] = useState<FirstTry[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [hintShown, setHintShown] = useState(false);

  const question = questions[pos];
  const done = pos >= questions.length;

  // Time on a question = from showing it to the submit click.
  async function submit(text: string, clickedAt: number) {
    setPhase("grading");
    setError(null);
    try {
      const response = await fetch(gradeUrl(question.id), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          answer: text,
          mode,
          durationSec: clickedAt ? Math.max(0, Math.round((clickedAt - startedAt) / 1000)) : 0,
        }),
      });
      const body = (await response.json()) as GradeResponse & { error?: string };
      if (!response.ok) throw new Error(body.error ?? "Something went wrong. Try again.");
      setGraded(body);
      setPhase("feedback");

      setFirstTries((f) => [...f, { question, attemptId: body.attemptId, score: body.score }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setPhase("answer");
    }
  }

  async function next() {
    const nextPos = pos + 1;
    setPos(nextPos);
    setPhase("answer");
    setAnswer("");
    setStartedAt(performance.now());
    setGraded(null);
    setHintShown(false);
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (nextPos >= questions.length && finishUrl) {
      setFinishing(true);
      try {
        const response = await fetch(finishUrl, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ attemptIds: firstTries.map((t) => t.attemptId) }),
        });
        if (response.ok) setSummary(await response.json());
      } finally {
        setFinishing(false);
      }
    }
  }

  if (done) return renderEnd({ firstTries, summary, finishing });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-label={`${firstTries.length} of ${questions.length} answered`}>
          {questions.map((q, i) => (
            <span
              key={q.id}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                i < firstTries.length ? "bg-primary" : i === firstTries.length ? "bg-sunflower" : "bg-border",
              )}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {pos + 1} / {questions.length}
        </span>
      </div>

      <Card className="gap-0 py-0">
        <CardContent className="flex flex-col gap-5 p-5 sm:p-7">
          {question.topicTitle && (
            <Badge variant="secondary" className="w-fit max-w-full truncate">
              {question.topicTitle}
            </Badge>
          )}
          <p className="text-lg leading-7 font-medium sm:text-xl">{question.text}</p>

          {question.hint && phase !== "feedback" &&
            (hintShown ? (
              <p className="rounded-lg bg-muted/70 px-3 py-2 text-sm leading-6 text-muted-foreground">
                <span className="font-medium text-foreground">Reminder: </span>
                {question.hint}
              </p>
            ) : (
              <Button variant="ghost" size="sm" className="-mt-3 w-fit text-muted-foreground" onClick={() => setHintShown(true)}>
                Remind me
              </Button>
            ))}

          {(phase === "answer" || phase === "grading") && (
            <div className="flex flex-col gap-3">
              <Textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={5}
                maxLength={5000}
                autoFocus
                disabled={phase === "grading"}
                placeholder="Answer from memory. A sentence or two is enough."
                aria-label="Your answer"
                className="min-h-32 bg-background px-3 py-2.5 md:text-base"
              />
              {error && (
                <p className="text-sm text-coral-foreground" role="alert">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap justify-between gap-2">
                <Button variant="ghost" disabled={phase === "grading"} onClick={(e) => submit("", e.timeStamp)}>
                  I don&apos;t know
                </Button>
                <Button
                  size="lg"
                  className="h-10 px-4"
                  disabled={phase === "grading" || !answer.trim()}
                  onClick={(e) => submit(answer, e.timeStamp)}
                >
                  {phase === "grading" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Checking…
                    </>
                  ) : (
                    <>
                      Check answer <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {phase === "feedback" && graded && <Feedback graded={graded} />}
        </CardContent>

        {phase === "feedback" && (
          <div className="flex justify-end border-t bg-muted/50 px-5 py-4 sm:px-7">
            <Button size="lg" className="h-10 px-4" onClick={next} autoFocus>
              {pos + 1 >= questions.length ? finishLabels[mode] : "Next question"}{" "}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

/** The result part of an end screen: how many you got, partly got and missed. */
export function ScoreSummary({ firstTries }: { firstTries: FirstTry[] }) {
  const got = firstTries.filter((t) => t.score >= 4).length;
  const partly = firstTries.filter((t) => t.score === 3).length;
  const missed = firstTries.filter((t) => t.score <= 2).length;

  return (
    <div className="flex flex-wrap justify-center gap-2 text-base font-medium">
      <span className="rounded-full bg-success-soft px-3 py-1 text-success-foreground">{got} got it</span>
      <span className="rounded-full bg-sunflower-soft px-3 py-1 text-sunflower-foreground">{partly} partly</span>
      <span className="rounded-full bg-coral-soft px-3 py-1 text-coral-foreground">{missed} missed</span>
    </div>
  );
}

/** "Next review: tomorrow" line for an end screen. */
export function NextReview({ dueAt, label = "Next review" }: { dueAt: string; label?: string }) {
  return (
    <p className="flex items-center gap-1.5 text-sm">
      <CalendarClock className="size-4 text-primary" />
      <span>
        {label}: <strong>{formatDue(dueAt)}</strong>
      </span>
    </p>
  );
}

function Feedback({ graded }: { graded: GradeResponse }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className={cn("shrink-0 rounded-xl px-3 py-1.5 text-lg font-semibold", scoreTone(graded.score))}>
          {scoreWord(graded.score)}
        </span>
        <p className="leading-6">{graded.feedback}</p>
      </div>

      <div className="grid gap-3">
        <div className="flex flex-col gap-3 rounded-xl border bg-background p-3">
          {graded.points_hit.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">You got</span>
              <ul className="flex flex-col gap-1.5">
                {graded.points_hit.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm leading-6">
                    <Check className="mt-1 size-4 shrink-0 text-success" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {graded.points_missed.length > 0 && (
            <div className="flex flex-col gap-1.5">
              {/* A right answer can leave out details; they're extras, not misses. */}
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {graded.score >= 4 ? "Also worth knowing" : "What the answer needed"}
              </span>
              <ul className="flex flex-col gap-1.5">
                {graded.points_missed.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm leading-6">
                    {graded.score >= 4 ? (
                      <Plus className="mt-1 size-4 shrink-0 text-info-foreground" />
                    ) : (
                      <CircleDashed className="mt-1 size-4 shrink-0 text-sunflower-foreground" />
                    )}
                    <span className={cn(graded.score < 4 && "font-medium")}>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {graded.dueAt && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarClock className="size-4" />
          Back for review {formatDue(graded.dueAt)}
        </p>
      )}
    </div>
  );
}
