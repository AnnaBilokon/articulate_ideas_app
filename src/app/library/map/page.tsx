import { connection } from "next/server";
import { PageHeader } from "@/components/page-header";
import { buildKnowledgeMap, type MapItem } from "@/lib/knowledge-map";
import { db } from "@/lib/supabase";
import { LibraryTabs } from "../library-tabs";
import { KnowledgeMap } from "./knowledge-map";

// Library > Map: everything you've learned or saved, tied by shared subjects.
export default async function LibraryMapPage() {
  await connection(); // New topics, chats and ideas show up straight away.
  const supabase = db();
  const [{ data: topics }, { data: chats }, { data: ideas }] = await Promise.all([
    supabase.from("topics").select("id, title, topic_tags(tags(name))").neq("status", "inbox"),
    supabase.from("explorations").select("id, title, area"),
    supabase.from("saved_questions").select("id, text, title, area").is("started_at", null),
  ]);

  const items: MapItem[] = [
    ...(topics ?? []).map((t) => ({
      id: t.id,
      kind: "topic" as const,
      label: t.title,
      href: `/topics/${t.id}`,
      subjects: t.topic_tags.flatMap((tt) => (tt.tags ? [tt.tags.name] : [])),
    })),
    ...(chats ?? []).map((c) => ({
      id: c.id,
      kind: "chat" as const,
      label: c.title,
      href: `/explore/${c.id}`,
      subjects: c.area ? [c.area] : [],
    })),
    ...(ideas ?? []).map((q) => ({
      id: q.id,
      kind: "idea" as const,
      label: q.title ?? q.text,
      href: "/library/questions",
      subjects: q.area ? [q.area] : [],
    })),
  ];
  const { nodes, links } = buildKnowledgeMap(items);
  const savedCount = (ideas ?? []).length;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
      <PageHeader title="Library" description="Your topics, chats, and questions saved for later." />
      <LibraryTabs current="map" savedCount={savedCount} />
      <KnowledgeMap nodes={nodes} links={links} />
    </main>
  );
}
