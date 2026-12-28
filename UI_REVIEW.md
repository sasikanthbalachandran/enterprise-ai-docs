# Demo UI review and validation

Reviewed 28 December 2026. Scope: `eai-documents` only. No application service source, runtime configuration, database, queue, deployment, or dependencies were changed. Existing preview at port 4174 was reused. No package install or upgrade was run.

## Changes

- Consolidated the two competing end-of-file spacing override blocks into one responsive editorial style layer. Limited desktop reading widths, reduced section and footer gaps, and kept body text at readable line heights.
- Added restrained surface shadows, blue navigation/action accents, consistent card spacing, clear heading hierarchy, and reduced-motion support.
- Added a visible synthetic-data disclosure to all homepage preview tabs, labelled hypothetical causes as unconfirmed, identified gated connectors, and separated recorded deployment topology from proposed scaling.
- Added homepage access to scoped evidence and open acceptance limitations. Historical counts remain historical; backend behavior is not newly certified by this demo review.
- Made Overview reachable from navigation; corrected its footer target. Fixed the skip link so hash routing is preserved. Added an explicit unknown-page view.
- Flow selection now updates its shareable hash URL; invalid initial flow IDs use the F03 fallback.
- Search includes flow identifiers/routes. Glossary results open the corresponding filter. Glossary has result counts and an empty state.
- Search and expanded architecture dialogs retain keyboard focus, restore trigger focus, and lock background scrolling. Added a name to the architecture previous-layer button and current-page semantics to primary navigation.
- On small screens, architecture diagrams retain a readable minimum width and scroll inside their panels.

## Actual validation

- Final `npm run build`: passed TypeScript compilation and Vite production build (Vite 6.4.6, 1,600 transformed modules). Existing local dependencies used.
- Data reference check: 10 flows, 51 steps, 19 nodes, 24 edges, six services; zero missing node, edge, or service references.
- Browser at 1440 × 1000: homepage composition and Analytics preview; search F07; open F07 then select F04 and verify matching URL; manual next step and sequence details; detailed map Security lens, zoom to 110%, and Fit; skip link retains route and focuses main content.
- Browser at 390 × 844: homepage screenshot and menu, architecture expand/Escape, glossary ACL deep link (three matches), unmatched glossary empty state. Route sweep of Overview, Services, Query detail, Technology, Security, Observability, Deployment, Validation, Roadmap, Demo, Flows, and unknown page: no page-level horizontal overflow.
- Final mobile diagram check after reloading rebuilt assets: 700px diagram within a 341px panel, with no page-level overflow. Tab focus remained within expanded dialog.
- Browser console error check during the route sweep: zero captured errors.

## Limits

This verifies the static demo, sampled interactions, responsive layout, compilation, and data references. It does not validate live authentication, source permissions, model accuracy, service health, cloud deployment, or all historical technical claims in the handoff. Historical deployment content was preserved and labelled accordingly. No real service APIs or live write actions were used for validation. Browser checks were interactive, not a newly installed automated test suite.
