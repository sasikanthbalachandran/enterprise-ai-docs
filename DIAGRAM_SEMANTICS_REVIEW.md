# Diagram meaning, routing and walkthrough audit

Current broader review: [Service, storage and flow connection audit](CONNECTION_AUDIT.md). It supersedes this earlier partial audit where claims differ, including remote identity validation, direct Query log diagnosis, Evaluation report files and conditional ACL synchronization.

28 December 2026. Scope: eai-documents only. Service implementations were inspected read only; no backend request, queue operation, database write, model call or deployment was performed.

This review supersedes the earlier architecture/flow reviews where their routing, completeness or presentation claims conflict with the findings below. It also supersedes the earlier workspace review's description of the old replay/map presentation. The visual shell and original logo are retained.

## Why the earlier checks were insufficient

The old tests proved that arrow endpoints matched declared node boundaries. That did not prove that a line avoided unrelated boxes, that every illustrated operation targeted the correct system, or that the diagram was understandable.

The actual pre-change geometry audit found two routes through unrelated boxes:

- `e-acl-pg`: the ACL policy-store route passed through Ingestion SQS.
- `e-con-sources`: the ingestion consumer's source-read route passed through Evaluation.

Both reached the declared destination eventually, but visually suggested a different dependency. Both are rerouted. The new geometry test checks every segment against all unrelated component interiors, rather than just checking endpoints.

## Corrected meaning

| Area | Correction |
| --- | --- |
| Reference architecture | Selected component connections are drawn by default and numbered to match the inspector. Show all connections remains available. Queue arrows represent message delivery; API/database arrows represent the caller and target. Crossings are not junctions. |
| Query investigation context | Added Query → Agent for delegated investigation resolution and optional conversation linking. This path was absent from the reference map. |
| Conversation persistence | Added a separate Query → PostgreSQL relation for owned conversation state. It is explicitly separate from read-only corpus retrieval; it does not grant source business write authority. |
| F01 sign-in | Authorization callback, browser code exchange, token response and later backend verification are distinct steps. A callback code is not labelled an already established token session. |
| F02 ingestion | PostgreSQL commit, best-effort DynamoDB projection and consumer → ingestion SQS acknowledgement are distinct. ACK no longer appears to target DynamoDB. |
| F03 answers | Explicitly a representative indexed-answer route. Different intents/configurations can use different branches. Internal draft/review processing is not a network hop to another service. |
| F04 authorization | Explicitly separate Query and Agent callers using one ACL boundary, rather than one transaction that jumps between callers. |
| F05 investigations | Added relay → PostgreSQL outbox read, Agent database deduplication/lease, permitted evidence read, and separate human reader authorization and polling response. Queue receipt is not presented as a database lease claim. |
| F06 investigation conversation | Added Query → Agent resolution, current corpus checks, separate owned conversation state and conditional Agent link update. Opening the conversation does not imply a new model generation. |
| F07 Explorer/Analytics | Retained the typed UI → Query, Query → ACL, Query → corpus and Query → UI boundaries. |
| F08 evaluation | Retained explicit approved_live, delegated identity, configured canaries and tenant report storage. No completed live run is inferred. |
| F09/F10 | Rendered as operator inspection / historical release tasks without service-call arrows. They are not automated runtime chains or claims that a deployment occurred. |
| Six service detail sequences | Local identity verification and ACL decision binding use self loops. Removed the implied separate Scope signer participant for the batch decision path. Source systems and corpus are separate actors; local embeddings remain within Consumer; ingestion FIFO and intelligence standard queues are distinct. Human feed read authorization is shown separately from workload publication authorization. |

## Source references inspected

Paths below are relative to the EnterpriseAI workspace. They are implementation evidence for the represented boundaries, not evidence of current deployment health.

| Connections / behavior | Source |
| --- | --- |
| Browser sign-in, callback and token storage | `eai-application-services/packages/eai-ui/src/auth.ts` (`makeAuth`, in-memory user store and sessionStorage redirect state); `src/App.tsx` (`signinRedirect`, `signinRedirectCallback`). |
| UI requests to Query, Ingestion and Evaluation | UI `src/api.ts` (identity, stream/fallback and approved_live request) and `vite.config.ts` (backend proxy boundaries). |
| Human feed polling and detail | UI `src/IntelligenceFeedPanel.tsx`, workspace listing/detail requests. |
| Operational log reads | UI `src/LogsPage.tsx`, `/ui-logs-api/logs`. The combined log reader/EFS diagram boundary is operational, not a Query log-fetch API. |
| Query → Agent and separate conversation state | Query `src/eai_query_runtime/investigation_context.py`: `agent_request`, `readable`, `authorize_context`, `open_conversation`, conditional Agent link PUT. `bootstrap.py` wires `Conversations(store)`. |
| Query evidence/model/final authorization | Query `assistant_service.py` and `api.py`; the existing representative answer route and conversation release boundaries remain configuration dependent. |
| ACL batch decisions | Access Control `src/eai_access_control_service/api.py`: `/v1/access/decisions:batch`, workload/delegation checks, `service.evaluate_batch`, typed response. No separate signing-service call is introduced by that handler. |
| Ingestion durability and projection | Ingestion `jobs.py` (terminal execution and `_publish_status`), `durability.py` (leases and atomic outbox intent). |
| Ingestion queue acknowledgement | Ingestion `queueing.py`: receipt-handle `delete_message` and consumer terminal acknowledgement paths. |
| Independent scheduler | Ingestion `scheduler.py`, `queue.send(trigger)`. Scheduler is described as an independent producer and is not mislabelled as a consumer pipeline operation. It is not a separate node in this deliberately partial reference map. |
| Relay database read and queue publish | Ingestion `intelligence_outbox.py`: `FOR UPDATE SKIP LOCKED`, `send_message`, update `published_at` within the transaction. Duplicate send risk remains explicit. |
| Agent leases, evidence, publication and reader checks | Agent `intelligence.py`, `intelligence_lifecycle.py`, `intelligence_workspace.py`: duplicate lookup, lease claim/complete, current revisions, workload/reader authorization and database projections. |
| Delegated evaluation canaries | Evaluation `live_query.py`: Query identity call, versioned Hello/Thank you canaries, approved_live/profile constraints and sanitized reports. |

## Presentation changes

- Flow Explorer defaults to Step view with large, named FROM and TO components and an operation label. Component selection opens the existing role details and service reference.
- Internal steps have one component and a self loop; they are explicitly labelled as local processing.
- Mobile Step view stacks the two participants vertically without changing their meaning or direction.
- Sequence diagram remains available and uses component names instead of raw IDs such as `ing-con`.
- System context remains available. It shows only the current step's edge, reverses response direction and draws no network edge for an internal step. All relevant flow participants remain selectable.
- Play/Pause, step selection, sequence keyboard activation, zoom, Fit and expanded diagrams remain available. Replay is illustrative, never live traffic.
- Architecture offers direct entry points to the answer, indexing and investigation walkthroughs.
- Connection badges are placed apart from each other; a regression checks distinct positions for every focused component view.
- Historical static SVG downloads are retained with their historical/static warning. They are not exports of the current corrected interactive graph and should not be treated as current topology diagrams.

## Actual validation

- Production build (`npm run build`): passed, 1,607 modules transformed.
- `node --test tests/*.test.mjs`: **21 passed, 0 failed**. Covers endpoint attachment, unrelated-box intersections, visible endpoints in all lenses, correct response participants, active-edge isolation, distinct numbered badges, complete runtime participant declarations, ACK target/order, relay read/order, independent reader authorization, Query → Agent context, sign-in code/token separation, internal service processing and release artifact checks.
- `git diff --check`: passed.
- Reference data: **19 nodes, 30 declared relations** (the browser → UI logical relation is specific to Data Flow; Logical shows 29 when all connections are enabled). **10 walkthroughs / 67 steps**, including 8 runtime examples and 2 sets of operator tasks. Six service detail sequences were reviewed.
- Browser: Windows Edge, existing built preview on localhost:4174. Focused Query showed 8 direct relations; Show all showed 29 Logical relations. Component inspection and expanded dialog selection still worked, and Escape closed the dialog.
- Browser F03: default Step view showed UI Workspace → Query Runtime. Component inspection displayed Query details. Play advanced from submission to retrieval; Pause worked. Sequence response row selected `Step 8 of 8`, Query Runtime → UI Workspace.
- Browser F02: final step showed Queue acknowledgement and Ingestion Consumer → Ingestion SQS, distinct from the prior DynamoDB projection.
- Browser F05: step list contained relay database read, queue publication, database lease claim and separate human authorization. System context on the outbox-read step drew only Outbox Relay → PostgreSQL.
- Browser F06: showed Query → Agent resolution, corpus read, Query ACL authorization, separate conversation state and conditional Agent link update.
- Browser F09/F10: displayed inspection/procedure scope and the explicit no-service-request explanation; network diagram controls/arrows were absent.
- Browser F01: callback, code exchange and token response were separate rows. Internal session processing showed no network edge in context and one local self loop in Step view.
- Narrow browser check: at 300% zoom, approximately 640 CSS pixels wide, Step view used the vertical participant layout and retained labelled, selectable components. Browser zoom was restored to 100%. This was not a real-phone hardware test.
- Package manifests/lock and Layout (including the original logo) compare exactly with the pre-audit Git HEAD.

## Limits

This is a static source-informed documentation audit, not an instrumented production trace, exhaustive call graph or live platform acceptance. The map intentionally groups roles/stores and omits some framework, identity-refresh and operational details. A line crossing another line is not a junction. Conditional operations remain conditional. UI and source business state were not read or modified through live services. Existing runtime authorization, field ACL, read-only corpus enforcement and deployment gates are unchanged.

No commit, push, backend restart or public deployment was performed.

## DynamoDB clarification, 28 December 2026

The earlier map understated DynamoDB by showing only the consumer status connection. Source inspection confirms three storage purposes: ingestion job status metadata (`job_status.py`, `JobStatusRecord` / `DynamoDbJobStatusStore`), ingestion telemetry (`bootstrap.py`, `_build_observability_sinks`, telemetry category), and audit/security governance events. Ingestion composes separate telemetry and governance destinations. Query `bootstrap.py` also composes audit and security DynamoDbEventSink instances when `settings.audit.enabled` in its P1 composition. Ingestion `api.py` writes accepted status and reads console status through its job-status store. No live table contents or deployment configuration were queried.

Updated the DynamoDB node/inspector and consumer label, added Query → DynamoDB (explicitly conditional) and Ingestion API → DynamoDB, and aligned the Technology, Query service and Observability descriptions. DynamoDB is now visible in the Security lens. Application log files remain a separate CloudWatch/EFS concern; PostgreSQL remains the corpus/execution-state authority.

There are now 32 declared reference relations, superseding the earlier count. Final production build passed; all 22 tests passed, including a new DynamoDB-role regression and the existing unrelated-box routing and numbered-badge checks. This clarification was validated through source/data/build checks, without another browser acceptance run. No dependency or backend change, live operation or public deployment.
