"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatThaiDate } from "@/components/archive/format";
import { ScareLevel } from "@/components/archive/scare-level";
import { cn } from "@/lib/utils";
import { StoryRowActions } from "./story-row-actions";

export type CuratorStorySummary = {
  id: string;
  display_title: string;
  youtube_title: string;
  channel: string | null;
  status: "draft" | "published";
  added_at: string;
  broadcast_date: string | null;
  scare_level: number | null;
  storytellers: { name: string }[];
};

export type CuratorStatusFilter = "all" | "draft" | "published";

const STATUS_LABELS: Record<CuratorStatusFilter, string> = {
  all: "ทั้งหมด",
  draft: "ฉบับร่าง",
  published: "เผยแพร่แล้ว",
};

type Props = {
  stories: CuratorStorySummary[];
  initialStatus: CuratorStatusFilter;
};

export function CuratorStoryList({ stories, initialStatus }: Props) {
  const [status, setStatus] = useState<CuratorStatusFilter>(initialStatus);
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    let draft = 0;
    let published = 0;
    for (const s of stories) {
      if (s.status === "draft") draft += 1;
      else published += 1;
    }
    return { all: stories.length, draft, published };
  }, [stories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((s) => {
      if (status !== "all" && s.status !== status) return false;
      if (!q) return true;
      const haystack = [s.display_title, s.youtube_title, s.channel ?? "", ...s.storytellers.map((t) => t.name)]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [stories, status, query]);

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-semibold">เรื่องในคลัง</h1>
        <div className="flex flex-wrap gap-1" role="group" aria-label="กรองตามสถานะ">
          {(["all", "draft", "published"] as const).map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={status === value ? "secondary" : "ghost"}
              aria-pressed={status === value}
              onClick={() => setStatus(value)}
              className="gap-1.5"
            >
              <span>{STATUS_LABELS[value]}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{counts[value]}</span>
            </Button>
          ))}
        </div>
      </div>

      {stories.length > 0 && (
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อเรื่อง ชื่อคลิป ช่อง หรือผู้เล่า…"
            aria-label="ค้นหาเรื่องในคลัง"
            className="pr-9 pl-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="ล้างคำค้นหา"
              className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-xl border border-dashed py-12 text-center text-muted-foreground">
          <p>{query.trim() ? "ไม่พบเรื่องที่ตรงกับการค้นหา" : "ยังไม่มีเรื่อง"}</p>
          {query.trim() && (
            <Button type="button" size="sm" variant="outline" onClick={() => setQuery("")}>
              ล้างคำค้นหา
            </Button>
          )}
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {filtered.map((story) => (
            <li key={story.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="grid min-w-0 flex-1 gap-1">
                <Link href={`/admin/stories/${story.id}`} className="truncate font-medium hover:underline">
                  {story.display_title}
                </Link>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span>เพิ่มเมื่อ {formatThaiDate(story.added_at.slice(0, 10))}</span>
                  {story.broadcast_date && <span>· ออกอากาศ {formatThaiDate(story.broadcast_date)}</span>}
                  {story.channel && <span>· {story.channel}</span>}
                  {story.scare_level && (
                    <span className="inline-flex items-center gap-1">
                      · <ScareLevel level={story.scare_level} className="text-xs" />
                    </span>
                  )}
                </div>
              </div>
              <Badge
                variant={story.status === "published" ? "default" : "outline"}
                className={cn(story.status === "draft" && "text-muted-foreground")}
              >
                {STATUS_LABELS[story.status]}
              </Badge>
              <StoryRowActions storyId={story.id} status={story.status} title={story.display_title} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
