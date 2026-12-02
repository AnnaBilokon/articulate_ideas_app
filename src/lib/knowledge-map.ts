import { normalizeTag } from "@/lib/schemas/topic";

// The knowledge map: your topics, chats and saved ideas as dots, each tied to
// the subjects it shares with something else (a topic's tags, a chat's or an
// idea's area). Subjects only one thing has are left out, except that a dot
// with no shared subject keeps its first one, so nothing floats alone when
// it has a subject at all.

export type MapItem = {
  id: string;
  kind: "topic" | "chat" | "idea";
  label: string;
  href?: string;
  subjects: string[];
};

export type MapNode = {
  id: string;
  kind: "topic" | "chat" | "idea" | "subject";
  label: string;
  href?: string;
  // For a topic, the colour of its first subject (0-5).
  colorKey?: string;
  // How many things a subject ties together.
  count?: number;
};

export type MapLink = { source: string; target: string };

export function buildKnowledgeMap(items: MapItem[]): { nodes: MapNode[]; links: MapLink[] } {
  // Subjects by their normalized key ("Human mind & behaviour" and
  // "human-mind-behaviour" are one), labelled as an area is written when
  // there is one, otherwise as the tag with spaces.
  const labels = new Map<string, string>();
  const members = new Map<string, string[]>();
  const keysOf = new Map<string, string[]>();
  const written = (label: string) => /[A-Z&]/.test(label);
  for (const item of items) {
    const keys = [...new Set(item.subjects.map(normalizeTag).filter(Boolean))];
    keysOf.set(item.id, keys);
    item.subjects.forEach((raw) => {
      const key = normalizeTag(raw);
      const label = labels.get(key);
      if (key && (label === undefined || (written(raw) && !written(label))))
        labels.set(key, written(raw) ? raw.trim() : raw.replace(/-/g, " "));
    });
    for (const key of keys) members.set(key, [...(members.get(key) ?? []), item.id]);
  }

  const shown = new Set([...members].filter(([, ids]) => ids.length >= 2).map(([key]) => key));
  const links: MapLink[] = [];
  for (const item of items) {
    const keys = keysOf.get(item.id) ?? [];
    const shared = keys.filter((k) => shown.has(k));
    const tied = shared.length > 0 ? shared : keys.slice(0, 1);
    for (const key of tied) {
      shown.add(key);
      links.push({ source: item.id, target: `subject:${key}` });
    }
  }

  const nodes: MapNode[] = [
    ...items.map((item) => ({
      id: item.id,
      kind: item.kind,
      label: item.label,
      href: item.href,
      colorKey: item.kind === "topic" ? (keysOf.get(item.id)?.[0] ?? item.label) : undefined,
    })),
    ...[...shown].map((key) => ({
      id: `subject:${key}`,
      kind: "subject" as const,
      label: labels.get(key) ?? key,
      count: links.filter((l) => l.target === `subject:${key}`).length,
    })),
  ];
  return { nodes, links };
}
