import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, CheckCircle2, ChevronRight, MessagesSquare, Repeat } from "lucide-react";
import { ExploreStart } from "@/components/explore-start";
import { NextReviewLine } from "@/components/next-review-line";
import { PageHeader } from "@/components/page-header";
import { SavedForLater } from "@/components/saved-for-later";
import { tagColorClass } from "@/components/tag-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listExplorations } from "@/lib/explore";
import { nextLearnStep } from "@/lib/learn-flow";
import { reviewOverview } from "@/lib/reviews";
import { learningStreak, type Streak } from "@/lib/streak";
import { db } from "@/lib/supabase";
import { cn } from "@/lib/utils";

// Learning Today, kept to what you act on: ask or save a question, review
// what's due, and carry on with a topic you started.

const SAVED_ON_TODAY = 3;

export default async function LearnToday() {
  await connection(); // Read fresh data on every visit, not once at build.
  const supabase = db();
  const [{ data: all }, review, streak, chats, { data: saved, count: savedCount }] = await Promise.all([
    supabase
      .from("topics")
      .select("id, title, topic_tags(tags(name)), lesson_chunks(id), dumps(id)")
      .neq("status", "inbox")
      .order("created_at", { ascending: false }),
    reviewOverview(),
    learningStreak(),
    listExplorations(3),
    supabase
      .from("saved_questions")
      .select("id, text", { count: "exact" })
      .is("started_at", null)
      .order("created_at", { ascending: false })
      .limit(SAVED_ON_TODAY),
  ]);
  // Topics still in their first day: no lesson yet, or no quick recall.
  const inProgress = (all ?? []).filter((t) =>
    nextLearnStep({
      hasLesson: t.lesson_chunks.length > 0,
      hasDump: t.dumps.length > 0,
    }),
  );

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
      <PageHeader title="Today" description={streakLine(streak)} />

      {/* Curiosity first: ask anything, read a short intro, then talk it through. */}
      <Card className="bg-accent/50 ring-primary/20">
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <MessagesSquare className="size-5" />
            </span>
            <div className="flex flex-col gap-0.5">
              <h2 className="text-lg font-semibold tracking-tight text-heading">What are you curious about?</h2>
              <p className="text-sm text-muted-foreground">Ask and explore now, or save the question for later.</p>
            </div>
          </div>
          <ExploreStart />
          {chats.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-muted-foreground">Recent chats</span>
                <Link
                  href="/library/explore"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  All chats
                </Link>
              </div>
              <ul className="flex flex-wrap gap-2">
                {chats.map((chat) => (
                  <li key={chat.id}>
                    <Link
                      href={`/explore/${chat.id}`}
                      className="flex items-center gap-1.5 rounded-full bg-background px-3 py-1 text-sm font-medium ring-1 ring-foreground/10 transition-colors hover:bg-highlight hover:text-highlight-foreground"
                    >
                      {chat.title}
                      <ChevronRight className="size-3.5 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {review.today.length > 0 ? (
        <Card className="bg-sunflower-soft/70 ring-sunflower/50">
          <CardContent className="flex flex-wrap items-center gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sunflower text-sunflower-foreground">
              <Repeat className="size-5" />
            </span>
            <div className="flex min-w-48 flex-1 flex-col gap-0.5">
              <div className="font-medium">
                {review.today.length} {review.today.length === 1 ? "question" : "questions"} to review
              </div>
              <div className="text-sm text-muted-foreground">
                From {formatList([...new Set(review.today.map((q) => q.topicTitle))])}
              </div>
            </div>
            <Link href="/review" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
              Start review <ArrowRight className="size-4" />
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex items-start gap-3 rounded-xl bg-success-soft/60 p-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success-foreground" />
          <div className="text-sm">
            <div className="font-medium">
              {review.reviewedToday > 0
                ? `Reviews done for today: ${review.reviewedToday} ${review.reviewedToday === 1 ? "question" : "questions"}`
                : "No reviews due"}
            </div>
            {review.overflow > 0 ? (
              <div className="text-muted-foreground">
                {review.overflow} more {review.overflow === 1 ? "comes" : "come"} in the next days.
              </div>
            ) : (
              <NextReviewLine dueAt={review.nextDueAt} />
            )}
          </div>
        </div>
      )}

      {(saved ?? []).length > 0 && <SavedForLater ideas={saved ?? []} total={savedCount ?? 0} />}

      {inProgress.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Continue learning</h2>
          <ul className="flex flex-col gap-2">
            {inProgress.map((topic) => {
              const tags = topic.topic_tags.flatMap((tt) => (tt.tags ? [tt.tags.name] : []));
              const next = nextLearnStep({
                hasLesson: topic.lesson_chunks.length > 0,
                hasDump: topic.dumps.length > 0,
              });
              return (
                <li key={topic.id}>
                  <Link href={`/topics/${topic.id}`} className="group block">
                    <Card size="sm" className="transition-shadow group-hover:shadow-md group-hover:ring-primary/30">
                      <CardContent className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-xl text-base font-semibold",
                            tagColorClass(tags[0] ?? topic.title),
                          )}
                          aria-hidden
                        >
                          {topic.title.trim().charAt(0).toUpperCase()}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <div className="truncate font-medium">{topic.title}</div>
                          <div className="text-sm text-muted-foreground">Next: {next}</div>
                        </div>
                        <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </CardContent>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}

/** "🔥 12 days in a row", or how to keep or start it. */
function streakLine({ current, today }: Streak): string {
  if (current === 0) return "🌱 Learn something today to start a streak";
  const days = `🔥 ${current} ${current === 1 ? "day" : "days"} in a row`;
  return today ? days : `${days} · learn something today to keep it going`;
}

// "A", "A and B", "A, B and C"
function formatList(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
