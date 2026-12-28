# Architecture arrow review — 28 December 2026

The architecture map is a dependency reference, not an execution sequence. Previously its arrow badges were the one-based position of each connection in the selected component's filtered connection list. Selecting another component or lens could change that number. Treating those values as operation order is incorrect.

The map now uses C1, C2, etc. in both badges and the connection list, with an explicit explanation of their scope. The seven generated SVG atlases use the same connection-reference convention and visibly state that it is not execution order. Service prefixes identify services; progressive layers reveal dependencies. Scenario steps belong in Flow Explorer.

## Implementation checks

- `eai-ingestion-worker/src/eai_ingestion_worker/intelligence_outbox.py`: relay reads unpublished PostgreSQL outbox rows, sends to a dedicated standard intelligence queue, then marks publication. It is a separate role from ingestion consumption.
- `eai-agent-runtime/src/eai_agent_runtime/intelligence_transport.py`: delivery processing completes before SQS deletion; failures retain the delivery for retry. Database reads and persistence are separate from queue transport.
- `eai-query-runtime/src/eai_query_runtime/store.py`: corpus reads use a read-only pool; independently owned operational/conversation state has separate persistence. A Query-to-PostgreSQL arrow is not a business-record write sequence.

API/SQL arrows identify caller and dependency, rather than returned data direction. Queue arrows show message delivery. These relationships cannot be combined into one global timeline. Conditional adapters and recorded cloud topology do not establish current deployment health.

## Validation

Using existing local Node dependencies, without installation or version changes:

- `node scripts/export-architecture.mjs`: seven exports regenerated.
- `node node_modules/typescript/bin/tsc -b`: passed.
- `node node_modules/vite/bin/vite.js build`: passed; retained warning for a bundle over 500 kB.
- `node --test tests/architecture.test.mjs`: 23 passed, 0 failed.

This was a focused source and graph review, not a live end-to-end execution audit or browser visual acceptance. No backend code, configuration, dependency or live data was changed.

## Diagram interaction update

The interactive map now uses muted connections and hides C badges by default. Hovering or focusing a visible arrow emphasizes that path, rings both attachment points, highlights source/target cards, fades unrelated paths/cards, and displays direction and purpose above the map. Click/Enter pins a connection; Escape on the arrow or the clear button clears it. Connection-type filtering reduces the visible paths. The controls and status are available in the expanded modal; Fill window fits the remaining space beneath them.

Validation with existing local Node dependencies: TypeScript build passed; Vite production build passed with the existing >500 kB chunk warning; architecture and public-release suites passed 26/26. Local browser verification confirmed hover source/target highlighting, persistent click pinning, SQL filtering from 13 to 2 paths, Enter/Escape, corrected Fill window layout, and no captured browser console errors. No dependency versions or backend behavior changed.

### Owner correction: preserve the colored connections

Restored the existing distinct arrow colors at full opacity and thin width when selecting a component. Hover/focus/pin emphasizes the same arrow color and its endpoints; other arrows retain their colors at 45% opacity rather than nearly disappearing. Status text, endpoint rings and connection-list colors now agree. Updated the legend accordingly. TypeScript and Vite builds passed; architecture checks passed 23/23. The existing bundle-size warning remains.

### Fullscreen and banner removal

Removed the permanent Trace a connection/status section from normal and expanded views. Replaced Fill window with Full screen: requests the native browser Fullscreen API from the user click, opens the diagram without side panel/filter row, and falls back to a viewport modal if native fullscreen is unavailable. Escape closes the modal; exiting owned native fullscreen also closes it. Close exits only fullscreen started by this component; unmount cleanup releases it. Thin colored arrows and endpoint highlighting remain.

Validation: TypeScript and Vite builds passed (retained bundle-size warning); 23 architecture checks passed. Local embedded browser confirmed no trace banner, full-viewport diagram with no side/filter panel, and Escape returning to the page. The embedded browser did not enter native fullscreen (`document.fullscreenElement` remained empty), so native browser-chrome removal is implemented but not verified in this environment.

### Show all connections in fullscreen

Added the existing Show all connections checkbox to the expanded/fullscreen header (outside scenario replay). It shares state with the page checkbox, so selections persist between page and fullscreen. No separate row or trace banner was restored. TypeScript/Vite builds passed with the retained chunk warning; architecture suite passed 23/23.

### Matte layer palette and interaction completion

Applied pale blue to clients/identity, lavender to services, peach to ingestion, teal to data, cool gray to supporting adapters and neutral sand to authoritative sources. Layer frames use lighter companion fills. Selection and hover preserve the matte box fill and emphasize borders instead. Existing thin distinct arrow colors remain.

Corrected Close/backdrop to use native-fullscreen cleanup; added pending-request cancellation handling; fullscreen ignores hidden type filters and starts with all types. Added Clear pinned connection to the expanded header. Arrow tooltips now belong to their interactive group. Straight horizontal/vertical arrows have a nonzero focus box without additional pointer interception. Removed unused trace-banner CSS. Fullscreen sizing now measures available canvas space and scales explicit SVG dimensions, so zoom grows the diagram while keeping content reachable by scrolling. Color assignment stays stable when filtering the full map.

Actual validation with existing dependencies: seven SVG connection atlases regenerated, TypeScript build passed, Vite production build passed, architecture/public-release tests 26 passed / 0 failed. Existing >500 kB bundle warning retained. Local browser checks: matte layer appearance, all 46 connections after entering fullscreen from SQL-filtered page, selected-component mode with 13 arrows, zoom growth from about 1322×1009 to 1520×1160, pin/clear, unchanged lavender fill during selection, Close and Escape return to page, and horizontal Query→ACL arrow keyboard activation. No captured browser console errors during the main interaction checks. Native Fullscreen API remained unavailable in the embedded browser; viewport fallback was verified. No dependency or backend changes.
