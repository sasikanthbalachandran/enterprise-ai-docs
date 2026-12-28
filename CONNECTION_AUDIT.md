# Service, storage and flow connection audit

28 December 2026. Scope: documentation corrections based on the six application services, their composition code, transport adapters and recorded deployment configuration. No live service requests, source writes, queue operations, database operations, model calls or deployment were performed.

This audit supersedes connection claims in earlier diagram reviews when they conflict. In particular, the earlier local-only identity description and prohibition on a Query-to-log-files connection were incorrect.

## Result

The site now represents 24 components and 54 declared connections. Thirty reference entries group those connections by service or platform responsibility, with configuration conditions and workspace-relative source evidence. There are 13 flows: 11 runtime walkthroughs, one operator checklist and one historical release procedure, containing 92 steps in total.

The interactive architecture, progressive reveal, individual flow diagrams, service sequences and all seven downloadable SVGs were reviewed together. Downloads are now generated connection atlases: one row per declared connection with an explicit caller/message origin, recipient, purpose and applicable views. They share the interactive graph's data instead of preserving a contradictory historical drawing. The original Enterprise AI logo and visual shell are retained.

The home illustration is explicitly labeled a conceptual value chain rather than an execution trace. The deployment container overview no longer hard-codes the incorrect 300-second scheduler cadence; the implementation has a configurable interval with a daily CLI default.

## Corrections found through implementation review

| Boundary | Finding and correction |
| --- | --- |
| Query identity | `identity.py` composes ZITADEL introspection and fresh roles/userinfo checks. Replaced the inaccurate local JWT/key-discovery self-loop with a remote identity connection. Separate workload-token acquisition and native-source token exchange are conditional purposes of the same provider boundary. |
| Other service identity | Added ACL, Agent, Ingestion API and consumer identity connections. Evaluation's live adapter delegates authentication to Query instead of inventing a direct Evaluation-to-ZITADEL call. |
| Query storage | Kept corpus SQL read-only and independently represented owned conversation-state writes. Added conditional lifecycle event publication/state persistence to the answer walkthrough. These do not authorize business-record writes. |
| Query source authorization | Added the conditional native ServiceNow authorization adapter. Central ACL remains the current governed decision boundary where selected; the native adapter is not drawn as a mandatory extra hop for every answer. |
| DynamoDB | Includes Ingestion accepted/terminal job status, telemetry, audit/security, optional shared versioned vision policy, and Query audit/security when enabled. API reads and policy control are not omitted. PostgreSQL still owns durable execution/corpus/outbox/investigation state. |
| ACL synchronization | Found the consumer's `acl_delta` branch. Added consumer-to-ACL event forwarding and F13, including durable typed acknowledgement before deleting the SQS delivery. This is separate from normal content indexing and does not establish that an external producer is active. |
| Ingestion scheduling | Added the separate scheduler and F11. It publishes minimal incremental FIFO triggers and does not execute connectors or create corpus jobs. EventBridge/Lambda is an alternative scheduling authority, not an assumed additional deployed hop. |
| Asynchronous intelligence | Preserved consumer transaction → PostgreSQL outbox → relay read/publish → separate intelligence queue → Agent. Added explicit Agent receipt acknowledgement after durable processing and its identity dependency. Human feed authorization remains independent of workload publication authorization. |
| Models and local files | Separated local embedding/reranking/cache adapters from remote generation. Added conditional Groq, HTTP embedding and enabled vision-provider capabilities. These do not imply every request invokes a provider, that Bedrock performs embeddings, or that all adapters are active. |
| Evaluation persistence | `live_query.configured_app` uses tenant-scoped `FileReportStore`, not an internal no-storage operation or inferred PostgreSQL/DynamoDB/S3 store. Added the report filesystem and corrected F08. |
| Evaluation deployment variants | The older task renderer starts `create_default_app`, which is health-only until adapters are supplied. The deployment launcher supports configured `live_query`. The docs now require checking the selected launcher/configuration before claiming live dependencies are active. |
| Log browsing | Split the private log reader from its files. Cloud nginx authorizes through Query `/internal/ops-authorize`, strips caller credentials, then proxies allowlisted reader endpoints. Local Vite has its own logging adapter. Added the guard and reader path to the reference and F12. |
| Log diagnosis | Query `log_intelligence.run_diagnosis` directly collects correlated files from its configured log directory after authentication/role checks, and can use the shared model gateway. This is distinct from the UI log-reader API and is now represented explicitly. |
| Logging producers | Added deployment-view file logging paths for Query, ACL, Agent, Evaluation and Ingestion API/consumer/scheduler/relay. ACL's default audit/security sink is `JsonLoggingSink`; an ACL DynamoDB connection is not inferred. |
| EFS and platform | Recorded task renderer supplies backend log mounts, a read-only reader mount, separate Ingestion artifact mounts and `awslogs` delivery. Application path selection still matters. IAM/secret injection, image delivery/ECR and build artifacts are explained as infrastructure relationships, not invented query-time business-data calls. |
| UI health | Added the UI-to-ACL live/readiness connection, explicitly restricted to health endpoints. The allowlisted UI gateway does not expose ACL decision APIs. |

## Source trail

The maintained, per-connection source trail is [connections.ts](src/data/connections.ts). Every declared graph connection is covered by at least one reference entry; the regression suite checks reference paths exist and graph IDs resolve. The same reference is visible on the Architecture page, filterable by service, and on each of the six service pages.

Key composition evidence:

- Query: [bootstrap](../eai-application-services/packages/eai-query-runtime/src/eai_query_runtime/bootstrap.py), [identity](../eai-application-services/packages/eai-query-runtime/src/eai_query_runtime/identity.py), [authorization](../eai-application-services/packages/eai-query-runtime/src/eai_query_runtime/source_authorization.py), [log diagnosis](../eai-application-services/packages/eai-query-runtime/src/eai_query_runtime/log_intelligence.py).
- ACL: [runtime composition](../eai-application-services/packages/eai-access-control-service/src/eai_access_control_service/runtime.py), including persistent store, source fallback, identity transport and default event sinks.
- Ingestion: [bootstrap](../eai-application-services/packages/eai-ingestion-worker/src/eai_ingestion_worker/bootstrap.py), [queue dispatch and acknowledgement](../eai-application-services/packages/eai-ingestion-worker/src/eai_ingestion_worker/queueing.py), [ACL synchronization](../eai-application-services/packages/eai-ingestion-worker/src/eai_ingestion_worker/acl_sync.py), [scheduler](../eai-application-services/packages/eai-ingestion-worker/src/eai_ingestion_worker/scheduler.py), [vision policy store](../eai-application-services/packages/eai-ingestion-worker/src/eai_ingestion_worker/vision_policy.py).
- Agent: [intelligence deployment](../eai-application-services/packages/eai-agent-runtime/src/eai_agent_runtime/intelligence_deployment.py), [database and queue transport](../eai-application-services/packages/eai-agent-runtime/src/eai_agent_runtime/intelligence_transport.py), [evidence repository](../eai-application-services/packages/eai-agent-runtime/src/eai_agent_runtime/intelligence_repository.py).
- Evaluation: [live Query factory](../eai-application-services/packages/eai-evaluation-worker/src/eai_evaluation_worker/live_query.py), [default factory and APIs](../eai-application-services/packages/eai-evaluation-worker/src/eai_evaluation_worker/api.py).
- UI/platform: [API client](../eai-application-services/packages/eai-ui/src/api.ts), [local proxy/logging](../eai-application-services/packages/eai-ui/vite.config.ts), [cloud gateway](../Enterprise_AI_v2_Implementation_Pack/strategic-phase-07/staging-full/simple-fargate/source/gateway.conf), [operations guard](../Enterprise_AI_v2_Implementation_Pack/strategic-phase-07/staging-full/simple-fargate/source/deployment/query_server.py), [task renderer](../Enterprise_AI_v2_Implementation_Pack/strategic-phase-07/staging-full/simple-fargate/render-app.py), [deployment launcher](../Enterprise_AI_v2_Implementation_Pack/strategic-phase-07/staging-full/simple-fargate/source/deployment/runtime.py).

## Validation

- Production build passed using existing installed dependencies. Build now regenerates the seven static architecture exports before TypeScript/Vite compilation. The source-reference panel loads separately to avoid adding its entire content to the initial bundle.
- `node --test tests/*.test.mjs`: 26 passed. Includes graph attachment/visibility, orthogonal routing without unrelated-box intersections, distinct focused connection badges, step/edge direction, storage/identity boundaries, queue acknowledgement ordering, source-reference coverage, exact static-export parity and existing built-release/SVG checks.
- Manual browser validation on the local production preview: architecture navigation and expanded view; scheduler, private reader and report-file node selection; correct connection inspector content; Evaluation reference filter and deployment conditions; F13 selection, next-step navigation, consumer-to-SQS acknowledgement direction and sequence view. Expanded dialog closes with Escape.
- The expanded reference list exposed additional empty space beside the map; the component inspector now scrolls independently with keyboard focus support.
- No dependency installation or version change. No change to the original logo, backend services or live data.

## Limits

This is a source/configuration audit, not a live deployment or interoperability certification. It does not prove that a running installed wheel/image matches the reviewed source, that configured credentials/mounts/endpoints are currently available, or that signed-in evaluation acceptance has occurred. Deployment variants and optional adapters are labeled rather than conflated into one unconditional topology.

The map groups calls by component and purpose. It does not draw every individual SQL statement, authorization subrequest, retry, log emission or framework function as a separate service. Source references and focused service filters provide the detailed conditions. Regression coverage prevents the documented graph, flows and exports from silently disagreeing; it does not automatically discover future backend dependencies.
