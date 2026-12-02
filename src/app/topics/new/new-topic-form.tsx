"use client";

import { useActionState, useState } from "react";
import { ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_SOURCE_CHARS, type TopicLevel } from "@/lib/schemas/topic";
import { cn } from "@/lib/utils";
import { createTopic, type NewTopicState } from "./actions";

const initialState: NewTopicState = { error: null };

const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

// Starting values, filled in when coming from a chat or a saved question
// (which is then marked as started). Level, questions and tags aren't asked
// for: they come along as hidden fields when given, Claude adds tags with the
// summary, and the lesson style is a surprise.
export type NewTopicInitial = {
  title: string;
  level: TopicLevel;
  questions: string;
  tags: string;
  savedQuestionId: string | null;
};

// Fields are controlled: React resets uncontrolled fields after every form
// action, which would wipe pasted material when the server returns an error.
export function NewTopicForm({ initial }: { initial: NewTopicInitial }) {
  const [state, formAction, pending] = useActionState(createTopic, initialState);
  const [title, setTitle] = useState(initial.title);
  const [own, setOwn] = useState(false);
  const [source, setSource] = useState("");

  return (
    <form action={formAction}>
      {initial.savedQuestionId && <input type="hidden" name="savedQuestionId" value={initial.savedQuestionId} />}
      <input type="hidden" name="level" value={initial.level} />
      <input type="hidden" name="lessonStyle" value="surprise" />
      <input type="hidden" name="questions" value={initial.questions} />
      <input type="hidden" name="tags" value={initial.tags} />
      <input type="hidden" name="mode" value={own ? "own" : "research"} />
      <Card className="gap-0 py-0">
        <CardContent className="flex flex-col gap-5 p-4 sm:p-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title" className="text-sm">
              What do you want to learn?
            </Label>
            <Input
              id="title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Opportunity cost"
              required
              maxLength={200}
              autoFocus
              className="h-12 bg-background px-3 text-lg md:text-lg"
            />
            <p className="text-sm text-muted-foreground">
              {own
                ? "The lesson is made from your material."
                : "Claude looks it up and writes a short lesson in parts."}
            </p>
          </div>

          {own ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="source">Your material</Label>
              <Textarea
                id="source"
                name="source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                rows={10}
                maxLength={MAX_SOURCE_CHARS}
                placeholder="Paste your notes, an article, or a transcript. Claude organizes it into short lesson parts, fills small gaps, and flags anything that looks doubtful."
                className="min-h-56 bg-background px-3 py-2.5 md:text-base"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                <span>
                  {wordCount(source).toLocaleString("en")} words · up to about 10,000. No web search, so check the facts
                  yourself.
                </span>
                <button type="button" className="font-medium hover:text-foreground" onClick={() => setOwn(false)}>
                  Look it up for me instead
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setOwn(true)}
              className="flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <FileText className="size-4" /> Use my own notes or an article instead
            </button>
          )}
        </CardContent>

        <div
          className={cn(
            "flex items-center gap-4 border-t bg-muted/50 px-4 py-4 sm:px-6",
            state.error ? "justify-between" : "justify-end",
          )}
        >
          {state.error && (
            <p className="text-sm text-coral-foreground" role="alert">
              {state.error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending} className="h-10 px-4">
            {pending ? "Saving…" : "Create topic"}
            {!pending && <ArrowRight className="size-4" />}
          </Button>
        </div>
      </Card>
    </form>
  );
}
