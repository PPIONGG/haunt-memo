# Home, Map, Search and Mine are views on one page, not routes

The public Archive has four views (Home, Map, Search, Mine) behind a tab bar, but they're client state on the single public page rather than separate routes. All of them read the same Published Stories, which the page already ships whole for client-side search ([ADR 0001](0001-client-side-search.md)). Switching views therefore needs no request, and the page stays one statically generated, cached document. It also keeps [ADR 0002](0002-single-page-archive-link-out-to-youtube.md) intact: there are still no per-Story URLs.

## Consequences

- A view can't be bookmarked or shared, and URLs stay clean as the single Archive link (no `?view=` query noise).
- To keep mobile Fans arriving from Instagram from accidentally leaving the site when pressing Back, opening a Story detail modal or stepping away from Home pushes lightweight in-memory `history.pushState` entries handled via `popstate`: Back closes an open Story detail modal first, then returns to Home before exiting the Archive.
