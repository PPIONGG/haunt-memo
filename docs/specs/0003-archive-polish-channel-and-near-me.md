---
status: ready-for-agent
---

# Haunt Memo — Archive polish, Channel support, and Province-level Near Me

Builds on [0001](0001-haunt-memo-archive.md) and [0002](0002-streaming-layout-and-archive-map.md). It sharpens the public Archive and Curator admin experience for production use, adds YouTube Channel tracking and filtering, and brings Province-level "Near Me" discovery to the Archive Map while keeping the single-page Archive and SVG dot map architecture intact.

## Problem Statement

Haunt Memo's public Archive and Curator admin area work end to end, but several rough edges remain before the Archive grows to 100+ Stories and gets shared widely from Instagram:

- **Mobile navigation friction**: Fans arriving from an Instagram bio on a phone who open a Story detail modal or switch views and press Back leave the Archive back to Instagram instead of closing the modal or returning to Home.
- **Desktop navigation & sort friction**: The desktop navigation bar repeats the label "ค้นหา" beside the search box, and clicking a Tag or Storyteller inside Story detail discards the Fan's active sort order.
- **Crowded Map labels & no local discovery**: Central Region Provinces (`กรุงเทพมหานคร`, `นนทบุรี`, `พระนครศรีอยุธยา`) overlap their labels on the Archive Map, and Fans have no quick way to jump straight to Stories near where they are right now.
- **Missing Channel visibility**: Stories can come from any YouTube Channel, not only The Ghost Radio, yet the Channel name is neither stored nor searchable, so Fans cannot tell where a Story aired or filter by Channel.
- **Curator admin scaling**: As the Curator adds ~100 Stories, the admin list has no search input and no per-status counts, and still uses ghost emojis instead of the line-icon Scare Level used in the public Archive.
- **Production & developer readiness**: The site lacks a custom Link Preview (Open Graph) and Site Icon when shared on Instagram, LINE, Facebook, or X; Next.js `16.4.4` reports a known security vulnerability on startup; and running RLS integration tests clears local Supabase data with no one-command way to re-seed mock Stories.

## Solution

Deliver a cohesive set of polish, production-readiness, and Phase 2 enhancements without changing Haunt Memo's core simplicity:

- **Public Archive polish**: Rename the desktop browse link to "ทุกเรื่อง" to distinguish it from the search input, preserve the Fan's chosen sort order when jumping from Story detail via a Tag, Storyteller, or Channel, and wire lightweight browser history state so pressing Back on mobile closes an open Story detail modal or returns to Home without leaving the Archive or cluttering URLs.
- **Cleaner Map & Province-level Near Me**: De-overlap crowded Province labels on the Thailand SVG dot map with the selected Province always taking priority, and add a "ใกล้ฉัน" (Near Me) action beside the Region chips on the Map view that reads the Fan's GPS once in the browser (never sent to the server) to select the nearest Province that has Published Stories and display its approximate distance.
- **Channel support**: Store an optional `channel` text field on each Story, auto-fill it from YouTube oEmbed `author_name` when the Curator fetches a clip, offer autocomplete from existing Channels in the Curator form, display it in Story detail (clickable to filter), and let Fans search and filter by Channel in Search while keeping Home shelves and Story tiles uncluttered.
- **Curator admin scaling**: Add Story counts per status (`ทั้งหมด`, `ฉบับร่าง`, `เผยแพร่แล้ว`), text search over the admin Story list, and line-icon `ScareLevel` rendering across the admin area.
- **Production & DX**: Upgrade Next.js to a patched release, generate the night-scene Link Preview (`1200×630`) and Site Icon (`1024×1024`) in the Archive's visual style with code-rendered title/tagline for social sharing, and add an idempotent local database seed command (`pnpm db:seed`).

## User Stories

### Fan — navigation & browsing polish

1. As a Fan on desktop, I want the browse link in the top navigation bar labelled "ทุกเรื่อง" instead of "ค้นหา", so that its purpose is clearly distinct from the search input on the right.
2. As a Fan, I want my selected sort order to stay active when I tap a Tag, Storyteller, or Channel inside Story detail, so that I don't have to re-select how I want Stories sorted.
3. As a Fan arriving from Instagram on a phone, I want pressing Back while viewing Story detail to close the modal and return to the view I was on, so that I don't accidentally exit the Archive back to Instagram.
4. As a Fan on a phone, I want pressing Back from Map, Search, or Mine to return to Home before leaving the site, so that browser navigation matches how a native streaming app feels.
5. As a Fan copying the Archive link from my browser bar, I want the URL to stay clean without view query noise, so that sharing the site always shares the main Archive.

### Fan — Map readability & Near Me

6. As a Fan viewing the Archive Map, I want Province labels in dense areas like Bangkok, Nonthaburi, and Ayutthaya not to overlap each other, so that I can read every visible Province name cleanly.
7. As a Fan selecting a Province on the Map, I want the selected Province's label to always remain visible and unobstructed on top of neighbouring labels, so that I immediately confirm what I tapped.
8. As a Fan on the Map view, I want a "ใกล้ฉัน" (Near Me) button next to the Region chips, so that I can discover ghost Stories near where I am in one tap.
9. As a Fan tapping "ใกล้ฉัน", I want my location to be used only in my browser and never uploaded to any server, so that I stay completely anonymous.
10. As a Fan tapping "ใกล้ฉัน", I want the Map to select the nearest Province that actually has Published Stories and show the approximate distance in kilometres, so that I land on Stories I can listen to right away even if my exact Province has none yet.
11. As a Fan tapping "ใกล้ฉัน" while outside Thailand (more than ~300 km from the nearest Thai Province), I want a clear, polite notice that I'm outside Thailand rather than a confusing distance, so that the Map still makes sense.
12. As a Fan who denies location permission or uses a browser without geolocation, I want a calm, clear message without breaking the Map, so that I can keep browsing Provinces manually.

### Fan — Channel discovery

13. As a Fan reading Story detail, I want to see which YouTube Channel published the Story (when recorded), so that I know whether it came from The Ghost Radio or another Channel.
14. As a Fan reading Story detail, I want to tap the Channel name to jump to Search filtered to that Channel (keeping my current sort order), so that I can explore more Stories from that Channel.
15. As a Fan on Search, I want to filter Stories by Channel, so that I can browse a specific Channel's Stories inside the Archive.
16. As a Fan typing in Search, I want my text query to match Channel names as well as Display Title, Synopsis, Storytellers, and Place, so that typing a Channel name finds its Stories.
17. As a Fan browsing Home shelves and Story tiles, I want tiles to stay clean without adding Channel clutter, so that cards remain scannable at a glance.

### Fan — sharing & Link Preview

18. As a Fan or Curator pasting the Haunt Memo URL into Instagram, LINE, Facebook, or X, I want a dark, atmospheric `1200×630` Link Preview image with the Archive's Thai title and tagline, so that the link looks inviting and authentic to the Archive.
19. As a Fan saving the Archive to my phone's home screen or viewing browser tabs, I want a crisp ghost Site Icon matching the Archive's dark palette, so that Haunt Memo is easy to recognize.

### Curator — Channel entry & admin management

20. As the Curator adding a Story, I want the Channel name filled in automatically from YouTube oEmbed when I paste a YouTube link, so that I don't have to type it manually.
21. As the Curator re-fetching the same YouTube link after editing the Channel manually, I want my manual edit preserved rather than overwritten, while switching to a different clip fills the new clip's Channel.
22. As the Curator filling in the Story form, I want Channel autocomplete suggestions drawn from Channels already in the Archive while still being able to type a new Channel name, so that Channel spelling stays consistent.
23. As the Curator saving a Draft or Publishing a Story, I want Channel to remain optional so that existing Stories without a Channel or clips whose oEmbed lookup fails are never blocked from saving or publishing.
24. As the Curator managing 100+ Stories in `/admin`, I want to see how many Stories exist in each status (`ทั้งหมด`, `ฉบับร่าง`, `เผยแพร่แล้ว`), so that I immediately know how many Drafts await review.
25. As the Curator managing 100+ Stories in `/admin`, I want to search the admin Story list by text, so that I can find and edit a specific Story quickly without scrolling the entire list.
26. As the Curator using `/admin`, I want Scare Level displayed and picked with the same line-icon ghosts as the public Archive instead of emojis, so that the Curator area feels cohesive with the public site.

### Developer — security & local workflow

27. As the developer running the project locally, I want Next.js upgraded past the vulnerable `16.4.4` release so that `pnpm dev` starts cleanly without security-block exits and production deploys without the known advisory.
28. As the developer working against local Supabase, I want a single `pnpm db:seed` command that idempotently seeds realistic mock Published and Draft Stories (without overwriting existing real Stories), so that I can restore a rich local dataset right after running `pnpm test:rls`.

## Implementation Decisions

### Navigation & mobile Back button

- Desktop top navigation renames the browse view tab from "ค้นหา" to "ทุกเรื่อง"; mobile bottom tabs keep "ค้นหา".
- Jumping from Story detail via a Tag, Storyteller, or Channel passes the Fan's current `sort` criterion through so sorting is preserved.
- Mobile/browser Back handling uses `window.history.pushState` and `popstate` with in-memory history state only (no route changes and no `?view=` URL query parameters). Opening a Story detail modal or navigating away from Home pushes a lightweight state entry; pressing Back closes the open Story detail modal first, then returns to Home before allowing the browser to exit the site.
- Update ADR 0004 with a concise addendum recording that browser Back steps back through Story detail and Home via history state while keeping single-page clean URLs.

### Archive Map label de-overlap & Province-level Near Me

- Add a pure label-placement helper in the `archive-map` domain module that computes non-overlapping label positions (trying right, left, top, bottom offsets against an estimated label bounding box) while prioritizing the currently selected Province first, then higher-count Provinces. Labels that still collide after all candidate placements are suppressed unless they are the selected Province.
- Add a pure `nearestProvince` helper in the `archive-map` domain module that computes Haversine distance from a Fan's `(lat, lng)` to every Province present in `ProvinceStat[]` using the bundled 77-Province capital coordinates.
  - Returns `{ kind: "found", stat, distanceKm }` for the closest Province with Published Stories when within 300 km.
  - Returns `{ kind: "outside_thailand", nearest, distanceKm }` when the closest Province exceeds 300 km.
  - Returns `{ kind: "empty" }` when no Provinces have Published Stories.
- The Map view adds a "ใกล้ฉัน" button beside the Region chips. On click, it invokes `navigator.geolocation.getCurrentPosition` once in the browser (never persisted or transmitted), resets any active Region filter that would hide the matched Province, selects the matched Province, and displays an approximate distance badge/note (`ห่างประมาณ ~N กม.`). Denied permission, timeout, unavailable geolocation, and outside-Thailand states show calm inline Thai feedback without disrupting manual browsing.
- Update ADR 0005 with a concise addendum noting that "Near Me" operates at Province level using the bundled capital coordinates and browser-only geolocation, keeping the SVG dot map intact.

### Channel data model & flow

- Add a nullable `channel text` column to `stories` (trimmed non-empty or `null`; not required by `published_story_is_complete` so existing Published Stories and oEmbed failures remain valid).
- Extend the `save_story` RPC with `p_channel text default null` (normalized with `nullif(btrim(p_channel), '')`) and regenerate Supabase TypeScript types.
- Extend YouTube oEmbed lookup in `lookupYouTube` to return `channel` from oEmbed's `author_name` alongside `title`, and extend the pure `clip-prefill` domain module so `channel` follows the same overwrite rules as `youtubeTitle` and `broadcastDate` (fill when empty or switching to a different clip; preserve manual Curator edits when re-fetching the same clip).
- In the Curator Story form, add a Channel text input backed by autocomplete suggestions from distinct existing Channel names in the Archive.
- In the public Archive, extend `ArchiveStory` with `channel: string | null`, extend `ArchiveCriteria` with `channel?: string | null`, include `channel` in Fuse.js search keys, add a Channel selector in Search filter fields + active chip, and render a clickable Channel row in Story detail (shown only when non-null). Keep Home shelves and Story tiles unchanged.

### Open Graph Link Preview & Site Icon

- Generate the Link Preview background artwork (`1200×630`) and Site Icon (`1024×1024`) following the night-scene style guide in the project's image-prompts doc.
- Render the Archive's Thai title and tagline cleanly over the Link Preview artwork via Next.js Open Graph image convention (`opengraph-image`) and wire `metadata.openGraph`, `metadata.twitter`, and icon metadata in the root layout.

### Curator `/admin` improvements

- Query counts per status alongside the filtered admin Story list and display counts on each status filter button (`ทั้งหมด`, `ฉบับร่าง`, `เผยแพร่แล้ว`).
- Add a search input in `/admin` (querying via URL search param `q` or client/server filtering on Display Title / YouTube title / Storyteller / Channel) that composes with the status filter.
- Replace emoji `👻` Scare Level displays and picker buttons in `/admin` with the existing line-icon `ScareLevel` component (preserving accessible labels and keyboard/pressed states).

### Security upgrade & local mock seeding

- Upgrade Next.js on the current `dev` checkout to the latest patched version resolving the `16.4.4` security advisory (and matching `eslint-config-next` if applicable) without committing.
- Add an idempotent local seed script invoked via `pnpm db:seed` that inserts realistic mock Published Stories (spanning all four Regions plus unlocated Stories, with Channels, Tags, and Storytellers) and Draft Stories using `mock...` YouTube IDs and `ON CONFLICT DO NOTHING`, preserving any real Stories already in the local database.

## Testing Decisions

- Good tests verify external behaviour through each module's public interface (inputs → outputs, or role → allowed/denied), never internal implementation details, so refactors that preserve behaviour keep all tests green.
- **Seam 1 — Pure Domain Modules (Vitest unit tests, `pnpm test`)** *(existing seam)*:
  - `archive`: extend tests to cover `channel` exact filtering (alone and combined with other criteria and sorts), and fuzzy text search matching `channel`.
  - `archive-map`: extend tests to cover `nearestProvince` (closest populated Province, fallback to nearest populated Province when Fan's exact Province has 0 Stories, outside-Thailand > 300 km threshold, empty Archive) and pure map label placement (no overlapping bounding boxes for clustered Central Provinces, selected Province always placed and prioritized).
  - `clip-prefill`: extend tests to cover `channel` auto-fill on blank form, on switching clips, and preserving manual Curator edits when re-fetching the same clip.
  - Prior art: existing Vitest suites for `archive`, `archive-map`, and `clip-prefill`.
- **Seam 2 — Supabase Schema & RLS Integration Tests (Vitest against local Supabase, `pnpm test:rls`)** *(existing seam)*:
  - Verify `stories.channel` accepts `null` and text on both Draft and Published Stories without violating `published_story_is_complete`.
  - Verify `save_story` persists trimmed `channel` values (and converts blank strings to `null`) for the Curator, remains blocked for anonymous and non-Curator users, and exposes `channel` to anonymous Fans only on Published Stories.
  - Prior art: existing local Supabase RLS integration suite.
- **Manual & build verification**:
  - Verify `pnpm typecheck`, `pnpm lint`, and `pnpm build` after the Next.js upgrade and feature changes.
  - Verify mobile Back button, Map label layout, Near Me GPS flow, Open Graph preview output, `/admin` search/counts/icons, and `pnpm db:seed` manually on desktop and mobile viewports.

## Out of Scope

- Per-Story routes, deep links, or Instagram Story share cards (keeps ADR 0002 intact).
- Exact per-Story latitude/longitude coordinates or third-party tile map libraries (keeps ADR 0005 intact).
- Custom per-Story cover image uploads and Supabase Storage buckets (remains deferred).
- A normalized `channels` table with Curator rename/merge UI (can be introduced later if inconsistent Channel names become a real issue).
- Automated E2E/browser test framework.

## Further Notes

- Vocabulary strictly follows [GLOSSARY.md](../../GLOSSARY.md): Archive, Story, Channel, Curator, Fan, Synopsis, Display Title, Storyteller, Tag, Scare Level, Province, Region, Place, Broadcast Date, Added Date, Draft, Published.
- Because `gh` CLI is not installed in this local environment, this spec is stored in `docs/specs/` alongside `0001` and `0002` and can be mirrored to GitHub Issues on `PPIONGG/haunt-memo` with the `ready-for-agent` label whenever `gh` is available.
- Existing uncommitted UI polish changes on `dev` must remain uncommitted until the Curator reviews and commits them.
