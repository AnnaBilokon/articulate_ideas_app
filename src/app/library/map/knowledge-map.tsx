"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { tagColorIndex } from "@/components/tag-badge";
import type { MapLink, MapNode } from "@/lib/knowledge-map";
import { cn } from "@/lib/utils";

// The knowledge map, drawn as a small force simulation: dots push each other
// apart, lines pull tied dots together, and everything drifts to the middle.
// It blooms out from the centre, then settles into a gentle float. Drag a dot
// to move it; tap one to open it; hover (or focus) to light up its ties.
// Positions live in refs and are written straight to the SVG each frame, so
// React only re-renders on hover.

// Full class names so Tailwind finds them; indexed by tagColorIndex.
const topicColors = [
  "fill-tag-1 stroke-tag-1-foreground",
  "fill-tag-2 stroke-tag-2-foreground",
  "fill-tag-3 stroke-tag-3-foreground",
  "fill-tag-4 stroke-tag-4-foreground",
  "fill-tag-5 stroke-tag-5-foreground",
  "fill-tag-6 stroke-tag-6-foreground",
];

type Sim = { x: number; y: number; vx: number; vy: number; r: number; label: boolean; fixed: boolean; phase: number };

const radius = (node: MapNode) =>
  node.kind === "topic" ? 11 : node.kind === "chat" ? 9 : node.kind === "idea" ? 5 : Math.min(4 + (node.count ?? 1), 9);

const shortLabel = (label: string, max = 26) => (label.length > max ? `${label.slice(0, max - 1).trimEnd()}…` : label);

export function KnowledgeMap({ nodes, links }: { nodes: MapNode[]; links: MapLink[] }) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 720, h: 520 });
  const [active, setActive] = useState<string | null>(null);
  const sims = useRef<Sim[]>([]);
  const nodeEls = useRef<(SVGGElement | null)[]>([]);
  const linkEls = useRef<(SVGLineElement | null)[]>([]);
  const alpha = useRef(1);
  const drag = useRef<{ index: number; startX: number; startY: number; moved: boolean } | null>(null);

  const index = useMemo(() => new Map(nodes.map((n, i) => [n.id, i])), [nodes]);
  const pairs = useMemo(
    () => links.flatMap((l) => (index.has(l.source) && index.has(l.target) ? [[index.get(l.source)!, index.get(l.target)!]] : [])),
    [links, index],
  );
  const neighbours = useMemo(() => {
    const map = new Map<number, Set<number>>();
    for (const [a, b] of pairs) {
      map.set(a, (map.get(a) ?? new Set()).add(b));
      map.set(b, (map.get(b) ?? new Set()).add(a));
    }
    return map;
  }, [pairs]);

  // Fit the drawing to the box: the viewBox is the box in pixels, so text
  // stays the same size on a phone and on a wide screen.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      setSize({ w, h: w < 500 ? 540 : 600 });
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const { w, h } = size;
    // Start in a small ring at the centre, so the map blooms outwards.
    sims.current = nodes.map((node, i) => {
      const previous = sims.current[i];
      const angle = i * 2.399963; // the golden angle spreads them evenly
      return previous && sims.current.length === nodes.length
        ? { ...previous, x: Math.min(Math.max(previous.x, 20), w - 20), y: Math.min(Math.max(previous.y, 20), h - 20) }
        : { x: w / 2 + Math.cos(angle) * (8 + i), y: h / 2 + Math.sin(angle) * (8 + i), vx: 0, vy: 0, r: radius(node), label: node.kind === "topic" || node.kind === "chat", fixed: false, phase: i };
    });
    alpha.current = 1;

    const narrow = w < 500;
    const linkLength = narrow ? 80 : 125;
    const repel = narrow ? 3200 : 8000;
    // Room for a label either side of a dot near the edge.
    const padX = narrow ? 40 : 56;
    const padY = 28;

    function step() {
      const all = sims.current;
      const a = alpha.current;
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const p = all[i];
          const q = all[j];
          let dx = q.x - p.x;
          let dy = q.y - p.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 0.01) {
            dx = Math.random() - 0.5;
            dy = Math.random() - 0.5;
            d2 = dx * dx + dy * dy;
          }
          const d = Math.sqrt(d2);
          let f = (repel * a) / Math.max(d2, 100);
          // Never overlap, whatever the temperature.
          // Dots with a label underneath need more room.
          const gap = p.r + q.r + (p.label && q.label ? (narrow ? 56 : 80) : p.label || q.label ? 30 : 16);
          if (d < gap) f += (gap - d) * 0.25;
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;
          p.vx -= fx;
          p.vy -= fy;
          q.vx += fx;
          q.vy += fy;
        }
      }
      for (const [s, t] of pairs) {
        const p = all[s];
        const q = all[t];
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = ((d - linkLength) / d) * 0.06 * a;
        p.vx += dx * f;
        p.vy += dy * f;
        q.vx -= dx * f;
        q.vy -= dy * f;
      }
      for (const p of all) {
        if (p.fixed) {
          p.vx = p.vy = 0;
          continue;
        }
        p.vx += (w / 2 - p.x) * 0.003 * a;
        p.vy += (h / 2 - p.y) * 0.004 * a;
        p.vx *= 0.62;
        p.vy *= 0.62;
        p.x = Math.min(Math.max(p.x + p.vx, padX), w - padX);
        p.y = Math.min(Math.max(p.y + p.vy, padY), h - padY);
      }
      alpha.current = drag.current ? Math.max(a, 0.3) : Math.max(a * 0.985, 0.02);
    }

    function draw(time: number, float: boolean) {
      const all = sims.current;
      // A slow drift of a pixel or two keeps the map feeling alive.
      const pos = all.map((p) =>
        float && !p.fixed
          ? [p.x + Math.sin(time / 1700 + p.phase) * 1.6, p.y + Math.cos(time / 2100 + p.phase * 1.3) * 1.6]
          : [p.x, p.y],
      );
      nodeEls.current.forEach((el, i) => el?.setAttribute("transform", `translate(${pos[i][0]},${pos[i][1]})`));
      pairs.forEach(([s, t], i) => {
        const el = linkEls.current[i];
        if (!el) return;
        el.setAttribute("x1", String(pos[s][0]));
        el.setAttribute("y1", String(pos[s][1]));
        el.setAttribute("x2", String(pos[t][0]));
        el.setAttribute("y2", String(pos[t][1]));
      });
    }

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      for (let i = 0; i < 400; i++) step();
      draw(0, false);
      return;
    }
    let frame = requestAnimationFrame(function loop(time) {
      if (!document.hidden) {
        step();
        draw(time, true);
      }
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [nodes, pairs, size]);

  function toSvg(event: React.PointerEvent) {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onPointerDown(event: React.PointerEvent, i: number) {
    event.preventDefault();
    svgRef.current?.setPointerCapture(event.pointerId);
    drag.current = { index: i, startX: event.clientX, startY: event.clientY, moved: false };
    sims.current[i].fixed = true;
    alpha.current = Math.max(alpha.current, 0.3);
    setActive(nodes[i].id);
  }

  function onPointerMove(event: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (Math.hypot(event.clientX - d.startX, event.clientY - d.startY) > 5) d.moved = true;
    const { x, y } = toSvg(event);
    const p = sims.current[d.index];
    p.x = Math.min(Math.max(x, 16), size.w - 16);
    p.y = Math.min(Math.max(y, 16), size.h - 16);
  }

  function onPointerUp() {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    sims.current[d.index].fixed = false;
    const node = nodes[d.index];
    if (!d.moved && node.href) router.push(node.href);
  }

  const activeIndex = active ? index.get(active) : undefined;
  const lit = activeIndex === undefined ? null : new Set([activeIndex, ...(neighbours.get(activeIndex) ?? [])]);

  if (nodes.length === 0) {
    return (
      <p className="rounded-xl bg-muted/60 p-4 text-muted-foreground">
        Your map grows as you learn: every topic and chat becomes a dot, tied to the subjects it shares with others.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div ref={wrapRef} className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
        <svg
          ref={svgRef}
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          className="block touch-none select-none"
          role="img"
          aria-label="Map of your topics, chats and saved ideas, tied by the subjects they share"
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <g>
            {pairs.map(([s, t], i) => (
              <line
                key={`${s}-${t}`}
                ref={(el) => {
                  linkEls.current[i] = el;
                }}
                className={cn(
                  "transition-[stroke,opacity] duration-200",
                  lit && lit.has(s) && lit.has(t) && (s === activeIndex || t === activeIndex)
                    ? "stroke-primary opacity-90"
                    : lit
                      ? "stroke-border opacity-30"
                      : "stroke-border opacity-90",
                )}
                strokeWidth={1.5}
              />
            ))}
          </g>
          {nodes.map((node, i) => {
            const r = radius(node);
            const dim = lit !== null && !lit.has(i);
            const showLabel = node.kind !== "idea" || active === node.id;
            return (
              <g
                key={node.id}
                ref={(el) => {
                  nodeEls.current[i] = el;
                }}
                transform={`translate(${size.w / 2},${size.h / 2})`}
                className={cn(
                  "transition-opacity duration-200 outline-none",
                  dim && "opacity-25",
                  node.href ? "cursor-pointer" : "cursor-grab",
                )}
                tabIndex={node.href ? 0 : -1}
                role={node.href ? "link" : undefined}
                aria-label={node.href ? `${node.label} (${node.kind === "topic" ? "topic" : node.kind === "chat" ? "chat" : "saved idea"})` : undefined}
                onPointerDown={(e) => onPointerDown(e, i)}
                onPointerEnter={() => !drag.current && setActive(node.id)}
                onPointerLeave={() => !drag.current && setActive(null)}
                onFocus={() => setActive(node.id)}
                onBlur={() => setActive(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && node.href) router.push(node.href);
                }}
              >
                <title>{node.label}</title>
                {node.kind === "topic" && (
                  <circle r={r} strokeWidth={2} className={topicColors[tagColorIndex(node.colorKey ?? node.label)]} />
                )}
                {node.kind === "chat" && <circle r={r} strokeWidth={2} className="fill-accent stroke-primary" />}
                {node.kind === "idea" && (
                  <circle r={r} strokeWidth={1.5} strokeDasharray="2 2" className="fill-card stroke-muted-foreground" />
                )}
                {node.kind === "subject" && <circle r={r} className="fill-muted-foreground/70" />}
                {active === node.id && node.href && (
                  <circle r={r + 5} strokeWidth={2} className="fill-none stroke-primary/50" />
                )}
                {showLabel && (
                  <text
                    y={node.kind === "subject" ? -r - 6 : r + 15}
                    textAnchor="middle"
                    className={cn(
                      "stroke-card [paint-order:stroke]",
                      node.kind === "subject"
                        ? "fill-muted-foreground text-[11px] font-medium tracking-wide"
                        : "fill-foreground text-xs font-medium",
                    )}
                    strokeWidth={4}
                    strokeLinejoin="round"
                  >
                    {active === node.id ? node.label : shortLabel(node.label, node.kind === "subject" ? 20 : size.w < 500 ? 16 : 24)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <svg className="size-3.5" viewBox="0 0 14 14" aria-hidden>
            <circle cx="7" cy="7" r="5.5" strokeWidth="1.5" className="fill-tag-3 stroke-tag-3-foreground" />
          </svg>
          Topic
        </span>
        <span className="flex items-center gap-1.5">
          <svg className="size-3.5" viewBox="0 0 14 14" aria-hidden>
            <circle cx="7" cy="7" r="5.5" strokeWidth="1.5" className="fill-accent stroke-primary" />
          </svg>
          Chat
        </span>
        <span className="flex items-center gap-1.5">
          <svg className="size-3.5" viewBox="0 0 14 14" aria-hidden>
            <circle cx="7" cy="7" r="4.5" strokeWidth="1.5" strokeDasharray="2 2" className="fill-card stroke-muted-foreground" />
          </svg>
          Saved for later
        </span>
        <span className="flex items-center gap-1.5">
          <svg className="size-3.5" viewBox="0 0 14 14" aria-hidden>
            <circle cx="7" cy="7" r="3.5" className="fill-muted-foreground/70" />
          </svg>
          Subject
        </span>
        <span className="basis-full text-xs sm:ml-auto sm:basis-auto">Drag the dots · tap one to open it</span>
      </div>
    </div>
  );
}
