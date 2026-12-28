# Flow playback and implementation review

28 December 2026. Changes restricted to `eai-documents`. Actual service source was read only. No service restart, dependency change, production request, database/queue write, or deployment was performed.

## Playback and presentation fixes

- Sticky playback toolbar remains below the fixed header while reading the flow diagram or step list. Explicit high-contrast Play/Pause/Replay text, accessible toggle label, and step count remain visible.
- Playback uses a bounded timeout per step and stops at the final step. Pause stops both replay progression and active-edge animation. Manual selection pauses playback.
- Reverse steps reverse the SVG route and arrowhead: F03's answer now travels Query → UI instead of UI → Query.
- Less aggressive dimming keeps surrounding map context readable.
- Homepage transformation graphic now uses slate/blue surfaces, consistent blue connectors, and quieter secondary labels.

## Implementation comparison

These are illustrative summaries of implemented boundaries, not packet captures or evidence that every branch runs on every question.

| Flow | Source inspected (workspace-relative) | Findings / corrections |
| --- | --- | --- |
| F01 identity | `eai-application-services/packages/eai-ui/src/auth.ts` and `api.ts`; central identity boundary | Confirmed in-memory user store and sessionStorage redirect state. Identity response no longer appears to succeed before bearer validation. Token verification is an internal step; cached issuer keys do not imply one IdP network call per request. |
| F02 ingestion | Ingestion Worker `jobs.py`, `durability.py`, `intelligence_outbox.py` | Lease/database operations are database hops, not internal library arrows. Clarified terminal execution/governance before acknowledgment. Corpus/outbox and optional status projection are distinct boundaries. |
| F03 governed answer | Query Runtime `assistant_service.py`, `api.py`; UI `api.ts` | Added active streaming endpoint with nonstreaming fallback. Clarified configured framework review versus universal behavior; review can call the gateway. Included the existing post-conversation-persistence authorization recheck and rollback behavior. Reversed response arrow. |
| F04 field ACL | Access Control `api.py`; central authenticated batch decision boundary | Removed unsupported “signed scope” wording. Added missing policy-store edge; database reads are not internal library steps. |
| F05 intelligence | Ingestion `intelligence_outbox.py`; Agent `intelligence.py`, `intelligence_lifecycle.py`; UI `IntelligenceFeedPanel.tsx` | Relay uses transactional row locking and `published_at`, with at-least-once crash semantics. Added explicit Agent → PostgreSQL fenced finding/lifecycle/notification persistence before polling. Per-reader authorization remains separate from workload authorization. |
| F06 detail/conversation | UI `IntelligenceFeedPanel.tsx`, `Chat.tsx`, `intelligence-contracts.ts` | Confirmed Agent detail fetch and separate Query investigation-conversation route. Human authorization remains required for protected evidence. |
| F07 Explorer/Analytics | Query `api.py`, `workspace.py`; UI API contract | Fixed a UI → Query step incorrectly mapped to the Query → ACL edge. Added explicit authorization step. Explorer displays records; Analytics uses ECharts for computed aggregates. |
| F08 evaluation | Evaluation `live_query.py`; UI `api.ts` | Confirmed `approved_live`, delegated `/v1/identity`, and versioned Hello/Thank you canaries. This does not establish broader model quality or a completed operator run. |
| F09 diagnosis | Existing operational handoff; Query operational boundary | Labelled as an operator checklist rather than one automated request. Fixed log-reader edge endpoints so they match the displayed Query → EFS path. |
| F10 release | `documents/IMPLEMENTATION_STATUS.md`; existing build handoff | Explicitly labelled historical procedure rather than a newly executed deployment. Removed unrelated local-readiness evidence reference as deployment proof. Current Linux/build and runtime acceptance remain separate. |

## Validation

- TypeScript + Vite production build passed using existing dependencies.
- Structural check: 10 flows, 53 steps, 27 edges; zero missing step nodes, edge-endpoint mismatches, or cross-component steps falsely labelled internal.
- Browser: Play changes to Pause, replay advances, manual final-step selection shows Replay, paused active path is not animated.
- F03 final route verified in SVG: `M 274 276 L 246 276`, title `query → ui: Bearer API`.
- Scrolled desktop check: playback button remains within the viewport (top 80.5px, bottom 110.5px at 720px viewport height).
- Mobile 390 × 844: no document overflow, visible Pause control with white text on dark blue, active progression from step 1 to step 3 observed. Controls use a compact second-row grid.
- Homepage screenshot checked with unified slate/blue graphic.

## Limits

Static source comparison and browser demo validation only. No live authentication, runtime source permissions, real model outputs, deployment status, or complete end-to-end service acceptance was exercised. Flow F09 is an operator checklist, F10 is historical build guidance, and framework/model paths remain configuration-dependent. These distinctions are intentional and retained in the demo.
