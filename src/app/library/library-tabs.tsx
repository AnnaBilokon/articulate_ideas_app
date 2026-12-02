import Link from "next/link";
import { cn } from "@/lib/utils";

// The Library's lists: topics studied, chats explored, questions saved for later, and a map of them all.
export function LibraryTabs({ current, savedCount }: { current: "topics" | "explore" | "questions" | "map"; savedCount: number }) {
  const tabs = [
    { key: "topics", href: "/library", label: "Topics" },
    { key: "explore", href: "/library/explore", label: "Chats" },
    { key: "questions", href: "/library/questions", label: savedCount > 0 ? `Saved for later (${savedCount})` : "Saved for later" },
    { key: "map", href: "/library/map", label: "Map" },
  ] as const;
  return (
    <nav aria-label="Library" className="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)]">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={current === tab.key ? "page" : undefined}
          className={cn(
            "shrink-0 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
            current === tab.key
              ? "border-primary text-heading"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
