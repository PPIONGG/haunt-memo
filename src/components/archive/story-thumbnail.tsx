"use client";

import { GhostIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { youTubeThumbnailUrl } from "@/domain/youtube";
import { cn } from "@/lib/utils";

type ThumbSize = "max" | "hq" | "none";

type Props = {
  youtubeId: string;
  sizes: string;
  /** Ask for the 1280×720 thumbnail first; older clips without one fall back to the standard one. */
  large?: boolean;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
};

/** A Story's YouTube thumbnail, cropped to fill its box. Shows an atmospheric placeholder if YouTube has none. */
export function StoryThumbnail({ youtubeId, sizes, large = false, priority = false, className, imageClassName }: Props) {
  const thumbKey = `${youtubeId}:${large ? "max" : "hq"}`;
  const initialSize: ThumbSize = large ? "max" : "hq";
  const [fallbackState, setFallbackState] = useState<{ forKey: string; size: ThumbSize }>({
    forKey: thumbKey,
    size: initialSize,
  });
  const resolvedSize = fallbackState.forKey === thumbKey ? fallbackState.size : initialSize;
  const loadedSrcKey = `${thumbKey}:${resolvedSize}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const visible = priority || loadedKey === loadedSrcKey;

  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      {resolvedSize !== "none" ? (
        <Image
          key={loadedSrcKey}
          src={youTubeThumbnailUrl(youtubeId, resolvedSize)}
          alt=""
          fill
          sizes={sizes}
          preload={priority}
          className={cn(
            "object-cover duration-300 ease-out",
            priority ? "opacity-100 transition-transform" : cn("transition-[opacity,transform]", visible ? "opacity-100" : "opacity-0"),
            imageClassName,
          )}
          onLoad={priority ? undefined : () => setLoadedKey(loadedSrcKey)}
          onError={() => setFallbackState({ forKey: thumbKey, size: resolvedSize === "max" ? "hq" : "none" })}
        />
      ) : (
        <div
          aria-hidden
          className={cn(
            "grid size-full place-items-center bg-gradient-to-br from-secondary via-card to-background text-faint/45 transition-transform duration-300 ease-out",
            imageClassName,
          )}
        >
          <GhostIcon className={cn(large ? "size-12" : "size-7")} strokeWidth={1.25} />
        </div>
      )}
    </div>
  );
}
