"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { pickRandomStory, queryArchive, type ArchiveCriteria, type ArchiveStory } from "@/domain/archive";
import { provinceStats } from "@/domain/archive-map";
import { isProvince, PROVINCES, type Province } from "@/domain/provinces";
import type { Shelf } from "@/domain/shelves";
import { useFanState } from "@/lib/fan-state-storage";
import { BottomTabs, MobileTopBar, TopNav, type ArchiveView } from "./app-chrome";
import type { ArchiveVocabulary } from "./filter-fields";
import { HomeView } from "./home-view";
import { MapView } from "./map-view";
import { MineView } from "./mine-view";
import { SearchView } from "./search-view";
import { StoryDetail } from "./story-detail";

type ArchiveHistoryState = { hauntMemo: true; depth: 1 | 2; view: ArchiveView; storyId: string | null };

function isArchiveHistoryState(value: unknown): value is ArchiveHistoryState {
  return typeof value === "object" && value !== null && (value as Partial<ArchiveHistoryState>).hauntMemo === true;
}

/** The public Archive: Home, Map, Search and Mine as views on one page (ADR 0004). */
export function ArchiveApp({ stories }: { stories: ArchiveStory[] }) {
  const [view, setView] = useState<ArchiveView>("home");
  const [criteria, setCriteria] = useState<ArchiveCriteria>({});
  const [openStoryId, setOpenStoryId] = useState<string | null>(null);
  const pendingViewRef = useRef<ArchiveView | null>(null);
  const { fanState, toggleListened, toggleFavourite } = useFanState();

  const stats = useMemo(() => provinceStats(stories), [stories]);
  const [mapProvince, setMapProvince] = useState<Province | null>(stats[0]?.province ?? null);
  const vocabulary = useMemo(() => vocabularyOf(stories), [stories]);
  const deferredCriteria = useDeferredValue(criteria);
  const results = useMemo(() => queryArchive(stories, deferredCriteria, fanState).stories, [stories, deferredCriteria, fanState]);
  const openStory = stories.find((s) => s.id === openStoryId) ?? null;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const pending = pendingViewRef.current;
      if (pending) {
        pendingViewRef.current = null;
        window.history.replaceState({ hauntMemo: true, depth: 1, view: pending, storyId: null } satisfies ArchiveHistoryState, "");
        setView(pending);
        setOpenStoryId(null);
        return;
      }
      if (isArchiveHistoryState(event.state)) {
        setView(event.state.view);
        setOpenStoryId(event.state.storyId);
      } else {
        setView("home");
        setOpenStoryId(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateView = useCallback(
    (next: ArchiveView) => {
      if (next === view && openStoryId === null) return;
      const current = window.history.state;
      if (next === "home") {
        if (isArchiveHistoryState(current)) {
          window.history.go(-current.depth);
          return;
        }
        setOpenStoryId(null);
        setView("home");
        return;
      }
      if (isArchiveHistoryState(current) && current.depth === 2) {
        pendingViewRef.current = next;
        window.history.back();
        return;
      }
      const nextState: ArchiveHistoryState = { hauntMemo: true, depth: 1, view: next, storyId: null };
      if (isArchiveHistoryState(current)) {
        window.history.replaceState(nextState, "");
      } else {
        window.history.pushState(nextState, "");
      }
      setOpenStoryId(null);
      setView(next);
    },
    [view, openStoryId],
  );

  const openStoryModal = useCallback(
    (id: string) => {
      const current = window.history.state;
      if (openStoryId === null) {
        const depth: 1 | 2 = isArchiveHistoryState(current) ? 2 : 1;
        window.history.pushState({ hauntMemo: true, depth, view, storyId: id } satisfies ArchiveHistoryState, "");
      } else {
        const depth: 1 | 2 = isArchiveHistoryState(current) ? current.depth : 1;
        window.history.replaceState({ hauntMemo: true, depth, view, storyId: id } satisfies ArchiveHistoryState, "");
      }
      setOpenStoryId(id);
    },
    [view, openStoryId],
  );

  const closeStoryModal = useCallback(() => {
    if (openStoryId === null) return;
    const current = window.history.state;
    if (isArchiveHistoryState(current) && current.storyId !== null) {
      window.history.back();
    } else {
      setOpenStoryId(null);
    }
  }, [openStoryId]);

  const search = (next: ArchiveCriteria) => {
    setCriteria(next);
    navigateView("search");
  };

  const openRandom = () => {
    const story = pickRandomStory(stories, view === "search" ? criteria : {}, fanState);
    if (story) openStoryModal(story.id);
  };

  const seeShelf = (shelf: Shelf) => {
    if (shelf.id === "unlistened") search({ listened: "unlistened" });
    else if (shelf.id === "scariest") search({ scareLevel: { min: 4 }, sort: "scare_desc" });
    else if (shelf.id.startsWith("tag:")) search({ tagIds: [shelf.id.slice(4)] });
    else search({});
  };

  const openMap = (province?: string) => {
    if (province && isProvince(province)) setMapProvince(province);
    navigateView("map");
  };

  const overHero = view === "home" && stories.length > 0;

  return (
    <div className="relative min-h-dvh font-light">
      <TopNav
        view={view}
        onView={navigateView}
        searchText={criteria.text ?? ""}
        onSearchText={(text) => search({ ...criteria, text })}
        onRandom={openRandom}
        overHero={overHero}
      />
      <MobileTopBar onHome={() => navigateView("home")} onRandom={openRandom} overHero={overHero} />

      <main>
        <div key={view} className="animate-hm-view-in">
          {view === "home" && (
            <HomeView stories={stories} stats={stats} fanState={fanState} onOpenStory={openStoryModal} onSeeShelf={seeShelf} onOpenMap={openMap} />
          )}
          {view === "map" && (
            <MapView
              stories={stories}
              stats={stats}
              fanState={fanState}
              selected={mapProvince}
              onSelect={setMapProvince}
              onOpenStory={openStoryModal}
              onSeeProvince={(province) => search({ province })}
            />
          )}
          {view === "search" && (
            <SearchView
              allCount={stories.length}
              results={results}
              criteria={criteria}
              onChange={setCriteria}
              vocabulary={vocabulary}
              fanState={fanState}
              onOpenStory={openStoryModal}
            />
          )}
          {view === "mine" && <MineView stories={stories} fanState={fanState} onOpenStory={openStoryModal} />}
        </div>
      </main>

      <BottomTabs view={view} onView={navigateView} />

      <StoryDetail
        story={openStory}
        stories={stories}
        stats={stats}
        fanState={fanState}
        onToggleListened={toggleListened}
        onToggleFavourite={toggleFavourite}
        onOpenStory={openStoryModal}
        onShowOnMap={(province) => openMap(province)}
        onSelectTag={(tagId) => search({ tagIds: [tagId], sort: criteria.sort })}
        onSelectStoryteller={(storytellerId) => search({ storytellerIds: [storytellerId], sort: criteria.sort })}
        onSelectChannel={(channel) => search({ channel, sort: criteria.sort })}
        onClose={closeStoryModal}
      />
    </div>
  );
}

function vocabularyOf(stories: readonly ArchiveStory[]): ArchiveVocabulary {
  const tags = new Map<string, { id: string; name: string; count: number }>();
  for (const tag of stories.flatMap((s) => s.tags)) {
    const entry = tags.get(tag.id) ?? { ...tag, count: 0 };
    entry.count += 1;
    tags.set(tag.id, entry);
  }
  const storytellers = new Map(stories.flatMap((s) => s.storytellers).map((t) => [t.id, t]));
  const provinces = new Set(stories.map((s) => s.province).filter((p) => p !== null));
  const channels = new Set(stories.map((s) => s.channel).filter((c): c is string => Boolean(c)));
  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "th");
  return {
    tags: [...tags.values()].sort((a, b) => b.count - a.count || byName(a, b)),
    storytellers: [...storytellers.values()].sort(byName),
    provinces: PROVINCES.filter((p) => provinces.has(p)),
    channels: [...channels].sort((a, b) => a.localeCompare(b, "th")),
  };
}
