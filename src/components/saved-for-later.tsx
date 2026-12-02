"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Bookmark, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Exploration } from "@/lib/schemas";

// Ideas saved from the Explore box, on Today until you explore them.
// "Explore" opens a chat with the idea as its question; the chat replaces it.

export type SavedIdea = { id: string; text: string };

export function SavedForLater({ ideas, total }: { ideas: SavedIdea[]; total: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function call(id: string, input: string, init: RequestInit) {
    setBusy(id);
    setError(null);
    try {
      const response = await fetch(input, init);
      const data = (await response.json().catch(() => null)) as { exploration?: Exploration; error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Something went wrong. Try again.");
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(null);
      return null;
    }
  }

  async function explore(idea: SavedIdea) {
    const data = await call(idea.id, "/api/explore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: idea.text, savedId: idea.id }),
    });
    if (data?.exploration) router.push(`/explore/${data.exploration.id}`);
  }

  async function remove(idea: SavedIdea) {
    if (await call(idea.id, `/api/saved-questions/${idea.id}`, { method: "DELETE" })) {
      setBusy(null);
      router.refresh();
    }
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <Bookmark className="size-4" /> Saved for later
        </h2>
        {total > ideas.length && (
          <Link
            href="/library/questions"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            All {total}
          </Link>
        )}
      </div>
      <ul className="flex flex-col gap-1.5">
        {ideas.map((idea) => (
          <li key={idea.id} className="flex items-center gap-2 rounded-xl bg-muted/60 py-1.5 pr-1.5 pl-3">
            <span className="min-w-0 flex-1 text-sm">{idea.text}</span>
            <Button
              size="sm"
              variant="outline"
              className="bg-background"
              disabled={busy !== null}
              onClick={() => explore(idea)}
            >
              {busy === idea.id ? <Loader2 className="size-3.5 animate-spin" /> : <ArrowRight className="size-3.5" />}
              Explore
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove “${idea.text}”`}
              disabled={busy !== null}
              onClick={() => remove(idea)}
            >
              <X className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
      {error && (
        <p className="text-sm text-coral-foreground" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
