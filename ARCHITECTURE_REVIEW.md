# Architecture graph review

28 December 2026. Demo-only changes. Actual application source was read for verification; no service source, dependency, configuration, process, database, queue, or deployment changed.

## Root cause

Data Flow independently filtered nodes and edges. It hid the CloudFront/ALB node while retaining the Browser User → CloudFront/ALB edge. Selecting Browser User therefore highlighted an arrow ending in empty space. The progressive diagram also maintained a second, simplified topology with different implied connections.

## Changes

- Added one shared view selector that renders an edge only when both endpoint nodes are visible.
- Data Flow now explicitly represents Browser User → UI Workspace as a logical interaction. Recorded cloud routing remains Browser → CloudFront/ALB → UI in Deployment/Logical views.
- Replaced the independent progressive topology with cumulative layer reveal over the same nodes, edges, and renderer as the detailed map. It reveals dependencies, not execution order.
- Added named incoming/outgoing connections to the selected-node panel. Buttons select the adjacent component, making each dependency followable.
- Corrected selection fallback when a lens or reveal stage hides the selected component. Hidden-zone frames are suppressed.
- Made Detailed System Map the architecture page default and added concise question/answer and ingestion/investigation path explanations.
- Renamed the consumer to distinguish it from the separately scheduled FIFO trigger producer; scheduler behavior is described rather than drawn as a consumer operation.
- Clarified cached identity metadata, scoped authorization results, and caller/dependency arrow semantics. Responses return over the same connection; flow replay reverses response arrows.
- Corrected the earlier log-path mistake: UI `LogsPage.tsx` fetches `/ui-logs-api/logs`, not Query → EFS. The combined Log Reader/EFS operational boundary and F09 now reflect this. This supersedes that portion of `FLOW_REVIEW.md`.
- Historical downloadable SVGs are explicitly labelled; they are not represented as exports of the corrected live diagram.

## Source comparison

- UI `vite.config.ts`: `/query-api` and `/ingestion-api` proxies, conditional Agent/Evaluation/ACL proxy paths.
- UI `src/LogsPage.tsx`: `/ui-logs-api/logs` fetch.
- Ingestion `scheduler.py`: independent minimal-envelope producer calls `queue.send`; it does not execute the indexing consumer pipeline.
- Existing `FLOW_REVIEW.md` provides the inspected Query/ACL/Ingestion/Agent/Evaluation execution boundaries. Source roles remain behind backend APIs; browser has no direct database/model/queue edge.

## Actual validation

- `npm run build`: TypeScript and Vite production build passed using unchanged installed dependencies.
- `node --test tests/architecture.test.mjs`: seven passed, zero failed. Covers visible endpoints in every lens, Browser → UI in Data Flow, recorded deployment route, partial reveal, polyline endpoints attached to their declared nodes, flow-step edge participants, and backend/log boundaries.
- Browser Data Flow: selecting Browser User displays UI Workspace as the outgoing connection; rendered path `M 137 132 L 137 230` terminates on the UI node.
- Browser lens sweep: Logical 18 nodes/27 edges; Data Flow 15/21; Security 18/14; Deployment 19/23. Zero dangling rendered edges in all views.
- Browser Deployment: follow Browser User → CloudFront/ALB through the connection list; panel shows the onward UI route.
- Layer reveal: Sources stage has one source node and zero edges; final stage reveals 19 nodes using the shared renderer.
- Mobile 390 × 844: final reveal has no document overflow, Expand opens and Escape closes correctly.
- F09 step two now displays UI → log reader/EFS with the correct endpoint boundary.
- Browser console: zero captured errors.

## Limits

The graph groups selected service/runtime roles and shared stores. It is an implementation-informed dependency map, not a complete network trace, every database transaction, current cloud discovery, or a live permission/health test. Scheduler, model gateway, and log reader are grouped/described boundaries. The recorded deployment is historical; no cloud state was queried or certified. Chronological examples remain in F01–F10.
