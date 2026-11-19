"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { ArchiveStory, FanState } from "@/domain/archive";
import { cn } from "@/lib/utils";
import { StoryTile } from "./story-tile";

type Props = {
  title: string;
  stories: ArchiveStory[];
  fanState: FanState;
  onOpenStory: (id: string) => void;
  onSeeAll?: () => void;
};

/** A titled, horizontally scrolling row of Stories, with scroll buttons for desktop mice. */
export function Shelf({ title, stories, fanState, onOpenStory, onSeeAll }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    updateEdges();
    const el = scrollerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateEdges, stories.length]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.round(el.clientWidth * 0.75), behavior: "smooth" });
  };

  return (
    <section className="grid min-w-0 gap-3">
      <div className="flex items-baseline justify-between px-4 lg:px-12">
        <h2 className="text-lg font-medium lg:text-[22px]">{title}</h2>
        {onSeeAll && (
          <button type="button" onClick={onSeeAll} className="flex items-center gap-0.5 py-1 text-[13px] text-faint hover:text-foreground">
            ดูทั้งหมด
            <ChevronRightIcon className="size-3.5" />
          </button>
        )}
      </div>
      <div className="group/shelf relative min-w-0">
        <div
          ref={scrollerRef}
          onScroll={updateEdges}
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 lg:scroll-px-12 lg:gap-4 lg:px-12"
        >
          {stories.map((story) => (
            <StoryTile
              key={story.id}
              story={story}
              listened={fanState.listened.has(story.id)}
              favourite={fanState.favourites.has(story.id)}
              onOpen={() => onOpenStory(story.id)}
              sizes="(min-width: 1024px) 256px, 168px"
              className="w-[168px] shrink-0 snap-start lg:w-64"
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={`เลื่อนแถว ${title} ไปทางซ้าย`}
          aria-hidden={!edges.left}
          tabIndex={edges.left ? 0 : -1}
          onClick={() => scrollByPage(-1)}
          className={cn(
            "absolute top-[56px] left-3 z-10 hidden size-10 place-items-center rounded-full border bg-background/85 text-foreground shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-accent active:scale-95 lg:grid",
            edges.left ? "scale-100 opacity-90 hover:opacity-100" : "pointer-events-none scale-90 opacity-0",
          )}
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <button
          type="button"
          aria-label={`เลื่อนแถว ${title} ไปทางขวา`}
          aria-hidden={!edges.right}
          tabIndex={edges.right ? 0 : -1}
          onClick={() => scrollByPage(1)}
          className={cn(
            "absolute top-[56px] right-3 z-10 hidden size-10 place-items-center rounded-full border bg-background/85 text-foreground shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-accent active:scale-95 lg:grid",
            edges.right ? "scale-100 opacity-90 hover:opacity-100" : "pointer-events-none scale-90 opacity-0",
          )}
        >
          <ChevronRightIcon className="size-5" />
        </button>
      </div>
    </section>
  );
}
