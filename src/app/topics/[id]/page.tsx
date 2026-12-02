import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  FilePenLine,
  Layers,
  Lightbulb,
  MessageCircleQuestion,
  MessagesSquare,
  PenLine,
  Target,
  TriangleAlert,
} from "lucide-react";
import { BackgroundBuilder } from "@/components/background-builder";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { topicAsks } from "@/lib/asks";
import { progressLine } from "@/lib/learn-flow";
import { formatDue } from "@/lib/schedule";
import { db } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { DeleteTopic } from "./delete-topic";
import { GlossaryEditor } from "./glossary-editor";
import { ResearchPanel } from "./research-panel";
import { YourQuestions } from "./your-questions";

// One page per topic. Until it's learned: what it's about and the two steps
// of day 1, the lesson and a quick recall, with the next one marked. Once
// learned: the summary (the Topic Card), what to do with it, and your own
// questions; the rest folds away at the bottom.

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });

export default async function TopicPage({ params }: PageProps<"/topics/[id]">) {
  await connection(); // Steps and reviews change as you learn.
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [{ data: topic }, asks] = await Promise.all([
    db()
      .from("topics")
      .select(
        "title, created_at, researched_at, source_text, user_questions(text, position), lesson_chunks(id, title), sources(url, title), topic_cards(one_sentence, paragraph, analogy, counterpoint), recall_questions(id, attempts(score, created_at), review_state(due_at)), glossary_terms(id, term, full_form, definition, example, source, created_at), dumps(created_at)",
      )
      .eq("id", id)
      .order("position", { referencedTable: "user_questions" })
      .order("position", { referencedTable: "lesson_chunks" })
      .order("created_at", { referencedTable: "glossary_terms" })
      .order("created_at", { referencedTable: "dumps" })
      .maybeSingle(),
    topicAsks(id),
  ]);
  if (!topic) notFound();

  const hasLesson = topic.lesson_chunks.length > 0;
  const card = topic.topic_cards;
  const learnedAt = topic.dumps[0]?.created_at ?? null;
  const parts = topic.lesson_chunks.length;
  const partTitles = Object.fromEntries(topic.lesson_chunks.map((c) => [c.id, c.title]));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <PageHeader
        title={topic.title}
        back={{ href: "/learn", label: "Today" }}
        description={
          learnedAt ? (
            <LearnedLine topic={topic} learnedAt={learnedAt} />
          ) : (
            "Day 1: a short lesson, then a quick recall."
          )
        }
      />

      {learnedAt ? (
        <>
          {card ? (
            <>
              <Card className="gap-0 py-0">
                <CardContent className="flex flex-col gap-3 border-l-4 border-primary p-5 sm:p-7">
                  <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    In one sentence
                  </span>
                  <p className="text-xl leading-snug font-medium text-balance sm:text-2xl">{card.one_sentence}</p>
                  <p className="text-base leading-7 text-foreground/90">{card.paragraph}</p>
                </CardContent>
              </Card>
              <div className="grid gap-4 sm:grid-cols-2">
                <Card size="sm" className="bg-sunflower-soft ring-sunflower/40">
                  <CardContent className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-2 text-sm font-medium text-sunflower-foreground">
                      <Lightbulb className="size-4" /> Picture it
                    </span>
                    <p className="leading-6">{card.analogy}</p>
                  </CardContent>
                </Card>
                <Card size="sm" className="bg-coral-soft ring-coral/30">
                  <CardContent className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-2 text-sm font-medium text-coral-foreground">
                      <TriangleAlert className="size-4" /> Common mistake
                    </span>
                    <p className="leading-6">{card.counterpoint}</p>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <Card>
              <CardContent>
                <BackgroundBuilder
                  endpoint={`/api/topics/${id}/card`}
                  startedAt={topic.researched_at}
                  waitingText="Writing your summary and review questions…"
                  buttonText="Write the summary"
                  icon={<Layers className="size-4" />}
                />
              </CardContent>
            </Card>
          )}

          <div className="grid gap-2 sm:grid-cols-3">
            <ActionLink
              href={`/topics/${id}/tutor`}
              icon={MessagesSquare}
              title="Talk it through"
              hint="Work the ideas out with a tutor"
            />
            <ActionLink
              href={`/topics/${id}/lesson`}
              icon={BookOpen}
              title="Read the lesson"
              hint={`${parts} short parts`}
            />
            <ActionLink href={`/topics/${id}/progress`} icon={Target} title="How you're doing" hint="What to work on" />
          </div>

          <Card id="your-questions">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircleQuestion className="size-4 text-primary" /> Ask about it
              </CardTitle>
              <CardDescription>
                Anything you&apos;d like to know or didn&apos;t quite get. Keep an answer by adding it to your reviews.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <YourQuestions topicId={id} asks={asks} partTitles={partTitles} />
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {topic.user_questions.length > 0 && (
            <Card size="sm">
              <CardContent className="flex flex-col gap-2">
                <span className="text-sm font-medium text-muted-foreground">You&apos;ll find out</span>
                <ul className="flex flex-col gap-1.5">
                  {topic.user_questions.slice(0, 4).map((q) => (
                    <li key={q.position} className="flex gap-2 leading-6">
                      <span className="text-primary">•</span>
                      {q.text}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <ol className="flex flex-col gap-3">
            <Step
              n={1}
              state="current"
              title="Read the lesson"
              hint={
                hasLesson
                  ? `${parts} short parts, about ${Math.max(5, parts * 3)} minutes`
                  : "Short parts, one idea each"
              }
            >
              {hasLesson ? (
                <Link href={`/topics/${id}/lesson`} className={cn(buttonVariants({ size: "lg" }), "h-10 w-fit px-4")}>
                  Start the lesson <ArrowRight className="size-4" />
                </Link>
              ) : (
                <ResearchPanel topicId={id} fromMaterial={Boolean(topic.source_text)} />
              )}
            </Step>
            <Step
              n={2}
              state={hasLesson ? "next" : "later"}
              title="Quick recall"
              hint="Close the lesson and write 3 things you remember. Then the summary opens here, and the questions come back in your reviews."
            >
              {hasLesson && (
                <Link
                  href={`/topics/${id}/dump`}
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 w-fit px-4")}
                >
                  <PenLine className="size-4" /> I&apos;ve read it: write 3 things
                </Link>
              )}
            </Step>
          </ol>
        </>
      )}

      <div className="flex flex-col gap-2">
        {hasLesson && (
          <details className="group rounded-xl border bg-card px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-muted-foreground select-none hover:text-foreground">
              Words from this topic ({topic.glossary_terms.length})
            </summary>
            <div className="mt-3">
              <GlossaryEditor topicId={id} terms={topic.glossary_terms} startedAt={topic.researched_at} />
            </div>
          </details>
        )}
        {topic.sources.length > 0 && (
          <details className="group rounded-xl border bg-card px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-muted-foreground select-none hover:text-foreground">
              Sources ({topic.sources.length})
            </summary>
            <ul className="mt-3 flex flex-col gap-1.5">
              {topic.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 text-sm text-info-foreground hover:underline"
                  >
                    <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
        {topic.source_text !== null && (
          <Link
            href={`/topics/${id}/material`}
            className="flex w-fit items-center gap-1.5 px-1 py-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <FilePenLine className="size-3.5" /> Edit your material
          </Link>
        )}
      </div>

      <DeleteTopic topicId={id} title={topic.title} />
    </main>
  );
}

/** "Learned 12 November · You can answer 9 of 14 questions · Next review Thursday". */
function LearnedLine({
  topic,
  learnedAt,
}: {
  topic: {
    created_at: string;
    recall_questions: { attempts: { score: number; created_at: string }[]; review_state: { due_at: string } | null }[];
  };
  learnedAt: string;
}) {
  const progress = progressLine(topic.recall_questions, topic.created_at);
  const nextDue = topic.recall_questions.flatMap((q) => (q.review_state ? [q.review_state.due_at] : [])).sort()[0];
  const due = nextDue
    ? new Date(nextDue) <= new Date()
      ? "Due for review today"
      : `Next review ${formatDue(nextDue)}`
    : null;
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="flex items-center gap-1 font-medium text-success-foreground">
        <Check className="size-4" /> Learned {dateFormat.format(new Date(learnedAt))}
      </span>
      {progress && <span>· {progress.replace(/, \d+ days? after you learned it$/, "")}</span>}
      {due && <span>· {due}</span>}
    </span>
  );
}

function Step({
  n,
  state,
  title,
  hint,
  children,
}: {
  n: number;
  state: "current" | "next" | "later";
  title: string;
  hint: string;
  children?: React.ReactNode;
}) {
  return (
    <li>
      <Card className={cn(state === "current" && "ring-2 ring-primary/40", state === "later" && "opacity-60")}>
        <CardContent className="flex gap-4">
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
              state === "current" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
            )}
          >
            {n}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-lg font-semibold tracking-tight text-heading">{title}</span>
              <span className="text-sm text-muted-foreground">{hint}</span>
            </div>
            {children}
          </div>
        </CardContent>
      </Card>
    </li>
  );
}

function ActionLink({
  href,
  icon: Icon,
  title,
  hint,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl bg-muted/60 p-3 transition-colors hover:bg-muted"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
