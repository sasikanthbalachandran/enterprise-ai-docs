import type { FlowRecord } from './types';

// Illustrative implementation traces; source review is recorded in DIAGRAM_SEMANTICS_REVIEW.md.
export const FLOWS: FlowRecord[] = [
  {
    "id": "F01",
    "title": "F01: Sign-in and trusted identity",
    "shortTitle": "Sign-in & Identity",
    "summary": "Browser Authorization Code + PKCE sign-in followed by fresh backend bearer verification.",
    "trigger": "A visitor opens the Enterprise AI application workspace.",
    "outcome": "A verified in-memory session can request eligible backend capabilities.",
    "status": "configured",
    "environment": "Local / Recorded Fargate",
    "evidenceRefs": [
      "EV-UI-CHECKS",
      "EV-LOCAL-READY"
    ],
    "nodeIds": [
      "browser",
      "edge",
      "ui",
      "zitadel",
      "query"
    ],
    "edgeIds": [
      "e-browser-edge",
      "e-edge-ui",
      "e-ui-zitadel",
      "e-ui-query",
      "e-query-zitadel"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "zitadel",
        "title": "Start PKCE authorization",
        "action": "UI initiates ZITADEL Authorization Code + PKCE flow.",
        "payload": "Code challenge, redirect URI, client ID (public client).",
        "authBoundary": "PKCE protects the public-client authorization exchange.",
        "stateChange": "Transient redirect state stored in sessionStorage.",
        "observableOutcome": "Browser redirects to ZITADEL login screen.",
        "edgeId": "e-ui-zitadel",
        "interaction": "redirect"
      },
      {
        "stepNumber": 2,
        "from": "zitadel",
        "to": "ui",
        "title": "Complete callback",
        "action": "Identity provider returns authorization code to configured callback.",
        "payload": "Authorization code and state at the registered callback.",
        "authBoundary": "Verified OIDC callback matches configured redirect URL.",
        "stateChange": "Callback state is checked; the code must still be exchanged.",
        "observableOutcome": "The browser has a code, not yet an established application session.",
        "edgeId": "e-ui-zitadel",
        "interaction": "redirect"
      },
      {
        "stepNumber": 3,
        "from": "ui",
        "to": "zitadel",
        "title": "Exchange the authorization code",
        "action": "The browser OIDC client exchanges the code at the issuer token endpoint with its PKCE verifier.",
        "payload": "Authorization code, code verifier and registered redirect URI.",
        "authBoundary": "Public client code exchange is performed by the browser OIDC library.",
        "stateChange": "Token request is sent to ZITADEL.",
        "observableOutcome": "Successful exchange is required before the workspace session is available.",
        "edgeId": "e-ui-zitadel"
      },
      {
        "stepNumber": 4,
        "from": "zitadel",
        "to": "ui",
        "title": "Receive the token response",
        "action": "ZITADEL returns the token response to the browser OIDC client after the successful code exchange.",
        "payload": "OIDC token response, retained by the configured in-memory user store.",
        "authBoundary": "Every protected backend still verifies the bearer credential independently.",
        "stateChange": "The OIDC client can establish its in-memory session.",
        "observableOutcome": "The UI can now request the trusted backend identity.",
        "edgeId": "e-ui-zitadel"
      },
      {
        "stepNumber": 5,
        "from": "ui",
        "to": "ui",
        "title": "Separate session vs preferences",
        "action": "UI isolates access-token state from non-secret view preferences.",
        "payload": "In-memory session object.",
        "authBoundary": "No DB, queue, or model credentials in browser.",
        "stateChange": "Protected records stay in memory only.",
        "observableOutcome": "Ready to fetch trusted backend identity.",
        "isInternal": true
      },
      {
        "stepNumber": 6,
        "from": "ui",
        "to": "query",
        "title": "Fetch trusted identity",
        "action": "UI sends Bearer GET /v1/identity to Query Runtime.",
        "payload": "Authorization: Bearer <access_token> (redacted).",
        "authBoundary": "Backend bearer verification required.",
        "stateChange": "None.",
        "observableOutcome": "Identity request admitted; response waits for bearer verification.",
        "edgeId": "e-ui-query",
        "example": "{\"tenant\":\"demo-tenant\",\"roles\":[\"ANALYST\"],\"request_id\":\"demo-request-001\"}"
      },
      {
        "stepNumber": 7,
        "from": "query",
        "to": "zitadel",
        "title": "Introspect and refresh caller context",
        "action": "Query introspects the bearer with ZITADEL, fetches current roles and userinfo, intersects current grants with token roles and enforces subject/tenant constraints. Identity outages fail closed.",
        "payload": "Remote introspection, current grants and userinfo.",
        "authBoundary": "Fresh remote identity validation; backend credentials remain private.",
        "stateChange": "Trusted caller context bound for request scope.",
        "observableOutcome": "Identity accepted or 401/403 returned.",
        "edgeId": "e-query-zitadel"
      },
      {
        "stepNumber": 8,
        "from": "query",
        "to": "ui",
        "title": "Render eligible navigation",
        "action": "UI renders allowed navigation and requests capabilities.",
        "payload": "Display identity and current capability catalog.",
        "authBoundary": "UI visibility is not permission; every backend call rechecks.",
        "stateChange": "Workspace unlocked for eligible features.",
        "observableOutcome": "User sees authorized tabs.",
        "edgeId": "e-ui-query"
      }
    ],
    "failureBranches": [
      "Expired identity, wrong tenant, or denied role clears/withholds protected content rather than treating denial as empty success.",
      "UI role checks control visibility only; hiding a button never grants or replaces backend authorization."
    ],
    "speakerNote": "Open with the boundary: PKCE proves who the user is, not which ticket fields they may read.",
    "kind": "runtime"
  },
  {
    "id": "F02",
    "title": "F02: Source ingestion to indexed corpus",
    "shortTitle": "Ingestion Pipeline",
    "summary": "Durable SQS handoff, fenced source read, canonical extraction/embedding, and atomic outbox commit.",
    "trigger": "Authorized manual ingestion POST or configured scheduled trigger.",
    "outcome": "Committed corpus state, operational status, and optional intelligence outbox intent.",
    "status": "verified",
    "environment": "Local / Recorded Fargate",
    "evidenceRefs": [
      "EV-LOCAL-READY",
      "EV-LOCAL-INTEL"
    ],
    "nodeIds": [
      "ui",
      "ing-api",
      "sqs-ing",
      "ing-con",
      "sources",
      "postgres",
      "dynamodb",
      "zitadel"
    ],
    "edgeIds": [
      "e-ui-ing",
      "e-ingapi-sqs",
      "e-sqs-con",
      "e-con-sources",
      "e-con-pg",
      "e-con-ddb",
      "e-con-zitadel"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "ing-api",
        "title": "Submit minimal trigger",
        "action": "API validates admission and prepares IngestionTriggerEnvelope.",
        "payload": "Opaque tenant/source/event IDs, operation, trace context.",
        "authBoundary": "Caller/event authorization checked at control plane.",
        "stateChange": "None in corpus yet.",
        "observableOutcome": "Validation succeeds or 4xx returned.",
        "edgeId": "e-ui-ing"
      },
      {
        "stepNumber": 2,
        "from": "ing-api",
        "to": "sqs-ing",
        "title": "Publish to FIFO SQS",
        "action": "Enqueue minimal canonical trigger; return 202 Accepted.",
        "payload": "No bearer tokens, passwords, DSNs, or document bodies.",
        "authBoundary": "Encrypted FIFO queue with DLQ policy.",
        "stateChange": "Durable trigger queued.",
        "observableOutcome": "Caller receives event reference (not completion proof).",
        "edgeId": "e-ingapi-sqs"
      },
      {
        "stepNumber": 3,
        "from": "sqs-ing",
        "to": "ing-con",
        "title": "Receive & deduplicate",
        "action": "Consumer receives delivery, obtains workload identity, validates contract.",
        "payload": "Canonical trigger envelope.",
        "authBoundary": "Workload identity verified.",
        "stateChange": "Deterministic job ID created or reused.",
        "observableOutcome": "Job execution begins.",
        "edgeId": "e-sqs-con"
      },
      {
        "stepNumber": 4,
        "from": "ing-con",
        "to": "zitadel",
        "title": "Obtain worker identity",
        "action": "Obtain and validate consumer identity through configured client credentials and introspection.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-con-zitadel"
      },
      {
        "stepNumber": 5,
        "from": "ing-con",
        "to": "postgres",
        "title": "Claim fenced leases",
        "action": "Claim source and job leases before reading or committing.",
        "payload": "Lease token and expiry.",
        "authBoundary": "Fences stale workers from committing as current.",
        "stateChange": "Job marked running under fenced lease.",
        "observableOutcome": "Exclusive execution ownership established.",
        "isInternal": false,
        "edgeId": "e-con-pg"
      },
      {
        "stepNumber": 6,
        "from": "ing-con",
        "to": "sources",
        "title": "Read current source record",
        "action": "Connector reads exact or incremental record and security metadata.",
        "payload": "Source API read request.",
        "authBoundary": "Exact webhook does not advance global schedule checkpoint.",
        "stateChange": "Raw record fetched in worker memory.",
        "observableOutcome": "Revision and ACL metadata captured.",
        "edgeId": "e-con-sources"
      },
      {
        "stepNumber": 7,
        "from": "ing-con",
        "to": "ing-con",
        "title": "Normalize, chunk & embed",
        "action": "Extract supported text, validate quality/security, chunk, and create 384-dim embeddings.",
        "payload": "Configured BGE-small local embedding recipe.",
        "authBoundary": "Parsing treats content as untrusted data.",
        "stateChange": "Prepared chunks and provenance bindings.",
        "observableOutcome": "Ready for atomic commit.",
        "isInternal": true
      },
      {
        "stepNumber": 8,
        "from": "ing-con",
        "to": "postgres",
        "title": "Atomic corpus + outbox commit",
        "action": "Transaction commits corpus, chunks/vectors, checkpoint, and eligible intelligence_outbox row.",
        "payload": "Version-bound records + minimal outbox intent.",
        "authBoundary": "Checked against current lease token.",
        "stateChange": "Durable corpus and outbox committed together.",
        "observableOutcome": "Required governance delivery satisfied.",
        "edgeId": "e-con-pg"
      },
      {
        "stepNumber": 9,
        "from": "ing-con",
        "to": "dynamodb",
        "title": "Update status projection",
        "action": "Attempt the terminal DynamoDB status projection. This is operational status, separate from the durable PostgreSQL execution record.",
        "payload": "Status: completed / skipped / failed.",
        "authBoundary": "Workload credentials; status projection is best effort.",
        "stateChange": "DynamoDB status is updated if projection succeeds; projection errors are logged.",
        "observableOutcome": "A projection attempt does not itself acknowledge the queue.",
        "edgeId": "e-con-ddb"
      },
      {
        "stepNumber": 10,
        "from": "ing-con",
        "to": "sqs-ing",
        "title": "Acknowledge the ingestion message",
        "action": "After durable terminal execution and required governance succeed, the consumer deletes the SQS message using its receipt handle.",
        "payload": "SQS receipt handle; no source record body.",
        "authBoundary": "Retryable execution or governance failure leaves the message available for retry.",
        "stateChange": "The acknowledged delivery is removed from ingestion SQS.",
        "observableOutcome": "This is a consumer-to-queue operation, not a DynamoDB write.",
        "edgeId": "e-sqs-con",
        "interaction": "acknowledgement"
      }
    ],
    "failureBranches": [
      "Missing permission blocks execution.",
      "Duplicate delivery reuses deterministic job ID (at-least-once delivery, not exactly-once).",
      "Expired lease cannot commit as current.",
      "Retryable infrastructure or governance failure leaves SQS message for retry/DLQ."
    ],
    "kind": "runtime"
  },
  {
    "id": "F03",
    "title": "F03: Question to governed answer",
    "shortTitle": "Governed Answer",
    "summary": "Representative indexed-answer walkthrough for synthetic DEMO-101: field authorization, read-only evidence retrieval, bounded generation and fresh release checks. Other intents can take different branches.",
    "trigger": "“Summarize DEMO-101 and distinguish evidence from possible causes.”",
    "outcome": "Reviewed, citation-linked answer with permitted evidence only.",
    "status": "verified",
    "environment": "Local snapshot (illustrative replay)",
    "evidenceRefs": [
      "EV-QUERY-TESTS"
    ],
    "nodeIds": [
      "browser",
      "ui",
      "query",
      "acl",
      "postgres",
      "bedrock",
      "zitadel",
      "dynamodb"
    ],
    "edgeIds": [
      "e-ui-query",
      "e-query-acl",
      "e-query-pg",
      "e-query-bedrock",
      "e-query-zitadel",
      "e-query-state",
      "e-query-ddb"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "query",
        "title": "Submit question",
        "action": "UI submits a governed question through /v1/query/stream with /v1/query fallback; conversation context uses backend-owned state.",
        "payload": "{\"question\":\"Summarize DEMO-101...\",\"generate\":true}",
        "authBoundary": "Current bearer token required.",
        "stateChange": "Request ID demo-request-001 assigned.",
        "observableOutcome": "Query admits bounded request.",
        "edgeId": "e-ui-query"
      },
      {
        "stepNumber": 2,
        "from": "query",
        "to": "zitadel",
        "title": "Refresh trusted caller identity",
        "action": "Introspect bearer and obtain current roles/profile before protected work.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-query-zitadel"
      },
      {
        "stepNumber": 3,
        "from": "query",
        "to": "acl",
        "title": "Establish field scope",
        "action": "Query requests batch decisions for required fields and source versions.",
        "payload": "tenant, principal, DEMO-101, requested fields, revision.",
        "authBoundary": "Unknown or denied fields cannot become a broad implicit query.",
        "stateChange": "None.",
        "observableOutcome": "Scoped ALLOW/DENY/MASKED decision returned.",
        "edgeId": "e-query-acl"
      },
      {
        "stepNumber": 4,
        "from": "query",
        "to": "postgres",
        "title": "Read-only retrieval",
        "action": "Execute typed SQL / lexical / vector retrieval using read-only corpus credentials.",
        "payload": "Typed capability filters.",
        "authBoundary": "No arbitrary browser SQL; read-only corpus pool.",
        "stateChange": "None.",
        "observableOutcome": "Candidate projections retrieved.",
        "edgeId": "e-query-pg"
      },
      {
        "stepNumber": 5,
        "from": "query",
        "to": "query",
        "title": "Project & inspect evidence",
        "action": "Project allowed fields, bind source version, inspect as untrusted content.",
        "payload": "DEMO-101 summary + permitted notes (restricted field masked).",
        "authBoundary": "Prompt injection / active-content inspection.",
        "stateChange": "Admissible evidence bundle assembled.",
        "observableOutcome": "Context owner-bound and still authorized.",
        "isInternal": true
      },
      {
        "stepNumber": 6,
        "from": "query",
        "to": "bedrock",
        "title": "Shared gateway egress",
        "action": "Check classification/region, target GPT-OSS 20B, and 20,000-token ceiling before calling Bedrock.",
        "payload": "Admitted evidence + structured draft schema (6,000 output reserve).",
        "authBoundary": "No silent provider substitution.",
        "stateChange": "Bounded draft returned.",
        "observableOutcome": "Exact supporting quotes attached to claims.",
        "edgeId": "e-query-bedrock"
      },
      {
        "stepNumber": 7,
        "from": "query",
        "to": "query",
        "title": "Validate & review draft",
        "action": "Validate supporting quotes and review the generated draft; the configured conversational path uses LangGraph/LangChain and DSPy review. These framework calls execute inside Query and may call the shared model gateway.",
        "payload": "Claims checked against exact contiguous quotes.",
        "authBoundary": "Unsupported assertions cannot become stated facts.",
        "stateChange": "Hypotheses separated from evidence.",
        "observableOutcome": "Release candidate prepared.",
        "isInternal": true
      },
      {
        "stepNumber": 8,
        "from": "query",
        "to": "acl",
        "title": "Fresh final-release fence",
        "action": "Recheck current source versions and field ACL before release; when a conversation turn is saved, repeat revalidation after persistence and roll back on failure.",
        "payload": "Cited evidence IDs & revisions.",
        "authBoundary": "Revocation or drift blocks protected release.",
        "stateChange": "Final release approved.",
        "observableOutcome": "Safe to publish answer and save turn.",
        "edgeId": "e-query-acl"
      },
      {
        "stepNumber": 9,
        "from": "query",
        "to": "postgres",
        "title": "Save active conversation turn when enabled",
        "action": "Conditionally persist owner/version-bound state, then repeat release authorization and roll back on failure. Corpus remains read-only.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "Conditional conversation-state write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-query-state"
      },
      {
        "stepNumber": 10,
        "from": "query",
        "to": "dynamodb",
        "title": "Publish configured audit and security events",
        "action": "When audit is enabled, publish required sanitized lifecycle events. This step groups events emitted at multiple request stages.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "Conditional operational event write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-query-ddb"
      },
      {
        "stepNumber": 11,
        "from": "query",
        "to": "ui",
        "title": "Return answer + citations",
        "action": "Return concise answer, citations, generated flag, and request_id.",
        "payload": "Synthetic DEMO-101 answer with masked restricted field note.",
        "authBoundary": "Complete allowed evidence stays inspectable.",
        "stateChange": "If a conversation is active, its turn was saved under owner/version checks and revalidated before response release.",
        "observableOutcome": "UI renders safe Markdown and citation drawer.",
        "edgeId": "e-ui-query"
      }
    ],
    "failureBranches": [
      "Unavailable generation may yield a clearly labeled authorized excerpt fallback.",
      "Budget failure rejects conservatively; it does not silently switch provider or truncate the primary record into a misleading answer.",
      "Root cause remains a hypothesis unless evidence establishes it."
    ],
    "speakerNote": "Highlight the final ACL fence before release. Access is checked both before retrieval and right before returning the answer.",
    "kind": "runtime"
  },
  {
    "id": "F04",
    "title": "F04: Field ACL and revocation",
    "shortTitle": "ACL & Revocation",
    "summary": "A Query authorization decision followed by an independent Agent recheck. These are separate callers using the same ACL boundary, not one distributed transaction.",
    "trigger": "Query or Agent requests access decisions for tenant/principal/resource/fields/version.",
    "outcome": "Scoped decision or fail-closed denial; no stale derived release.",
    "status": "implemented",
    "environment": "Reference ACL configuration",
    "evidenceRefs": [
      "EV-QUERY-TESTS"
    ],
    "nodeIds": [
      "query",
      "agent",
      "acl",
      "postgres",
      "sources",
      "zitadel"
    ],
    "edgeIds": [
      "e-query-acl",
      "e-agent-acl",
      "e-acl-sources",
      "e-acl-pg",
      "e-acl-zitadel"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "query",
        "to": "acl",
        "title": "Bind decision key",
        "action": "Caller sends tenant, principal, source, resource IDs, requested fields, and source versions.",
        "payload": "POST /v1/access/decisions:batch (max 500 items in ref config).",
        "authBoundary": "Workload + delegated user assertions verified.",
        "stateChange": "None.",
        "observableOutcome": "Batch accepted under 12s budget.",
        "edgeId": "e-query-acl"
      },
      {
        "stepNumber": 2,
        "from": "acl",
        "to": "zitadel",
        "title": "Authenticate ACL caller",
        "action": "Validate incoming workload/delegation through the configured identity transport.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-acl-zitadel"
      },
      {
        "stepNumber": 3,
        "from": "acl",
        "to": "postgres",
        "title": "Check policy snapshot",
        "action": "Read resource/security revision and limited-validity cache in eai_acl.",
        "payload": "Policy lookup.",
        "authBoundary": "Ref config disallows stale-snapshot fallback.",
        "stateChange": "None.",
        "observableOutcome": "Freshness evaluated.",
        "isInternal": false,
        "edgeId": "e-acl-pg"
      },
      {
        "stepNumber": 4,
        "from": "acl",
        "to": "sources",
        "title": "Targeted native fallback",
        "action": "Query native source authority when policy snapshot requires verification.",
        "payload": "Conservatively mapped source subject.",
        "authBoundary": "Ambiguous identity mapping denies.",
        "stateChange": "Policy cache/audit updated.",
        "observableOutcome": "Authoritative field permissions returned.",
        "edgeId": "e-acl-sources"
      },
      {
        "stepNumber": 5,
        "from": "acl",
        "to": "query",
        "title": "Return scoped decisions & fields",
        "action": "Return ALLOW / DENY / UNKNOWN plus allowed/denied/masked field lists.",
        "payload": "Demo Analyst vs Demo Operator field masks.",
        "authBoundary": "UNKNOWN never converts to ALLOW.",
        "stateChange": "None.",
        "observableOutcome": "Caller projects only permitted fields.",
        "edgeId": "e-query-acl"
      },
      {
        "stepNumber": 6,
        "from": "agent",
        "to": "acl",
        "title": "Recheck on revocation / drift",
        "action": "Before publishing derived content, recheck current revisions and field coverage.",
        "payload": "All contributing evidence refs.",
        "authBoundary": "Revoked field withholds derived finding.",
        "stateChange": "Content blocked or marked stale.",
        "observableOutcome": "No stale permission survives.",
        "edgeId": "e-agent-acl"
      }
    ],
    "failureBranches": [
      "Empty result and authorization outage must never share the same success label.",
      "ServiceNow assignment groups are not standalone ACL grants."
    ],
    "kind": "runtime"
  },
  {
    "id": "F05",
    "title": "F05: Corpus change to proactive investigation",
    "shortTitle": "Proactive Feed",
    "summary": "Outbox -> Intelligence SQS -> fenced Agent investigation -> authorized polling feed.",
    "trigger": "Eligible ingestion transaction commits minimal outbox intent with source revision.",
    "outcome": "Saved, fenced investigation visible only to readers with current access to all inputs.",
    "status": "verified",
    "environment": "Local recovery snapshot (cloud feed timeout open)",
    "evidenceRefs": [
      "EV-LOCAL-INTEL",
      "EV-AGENT-SIZING",
      "GATE-FARGATE-FEED"
    ],
    "nodeIds": [
      "ing-con",
      "postgres",
      "ing-rel",
      "sqs-intel",
      "agent",
      "acl",
      "bedrock",
      "ui",
      "zitadel"
    ],
    "edgeIds": [
      "e-con-pg",
      "e-rel-pg",
      "e-rel-sqsintel",
      "e-sqsintel-agent",
      "e-agent-acl",
      "e-agent-bedrock",
      "e-ui-agent",
      "e-agent-pg",
      "e-agent-zitadel"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ing-con",
        "to": "postgres",
        "title": "Commit outbox row",
        "action": "Ingestion commits corpus update and minimal intelligence_outbox intent atomically.",
        "payload": "Record ID, revision, trigger (no body).",
        "authBoundary": "Atomic DB boundary.",
        "stateChange": "Unpublished outbox row exists.",
        "observableOutcome": "Outbox commit is NOT analysis completion.",
        "edgeId": "e-con-pg"
      },
      {
        "stepNumber": 2,
        "from": "ing-rel",
        "to": "postgres",
        "title": "Read and lock the committed outbox row",
        "action": "The relay selects one unpublished intelligence_outbox row with FOR UPDATE SKIP LOCKED inside a database transaction.",
        "payload": "Committed minimal InvestigationEvent.",
        "authBoundary": "Backend database access; source content is not placed on the queue.",
        "stateChange": "The relay holds the row lock for publication.",
        "observableOutcome": "The relay obtained the event from PostgreSQL, not directly from the ingestion consumer.",
        "edgeId": "e-rel-pg"
      },
      {
        "stepNumber": 3,
        "from": "ing-rel",
        "to": "sqs-intel",
        "title": "Relay to intelligence queue",
        "action": "Relay locks one unpublished row with FOR UPDATE SKIP LOCKED, sends to dedicated standard SQS, then sets published_at in the transaction.",
        "payload": "Minimal version-bound InvestigationEvent.",
        "authBoundary": "Separate from ingestion FIFO queue.",
        "stateChange": "Outbox row marked sent.",
        "observableOutcome": "Event queued for Agent.",
        "edgeId": "e-rel-sqsintel"
      },
      {
        "stepNumber": 4,
        "from": "sqs-intel",
        "to": "agent",
        "title": "Receive the investigation event",
        "action": "The Agent long polls the separate intelligence SQS queue and receives the minimal event.",
        "payload": "Long poll 20s, visibility 120s, attempt deadline 100s.",
        "authBoundary": "Obsolete lease/revision cannot overwrite current.",
        "stateChange": "SQS delivery is in flight; database lease acquisition follows.",
        "observableOutcome": "Queue delivery alone does not claim an issue lease.",
        "edgeId": "e-sqsintel-agent"
      },
      {
        "stepNumber": 5,
        "from": "agent",
        "to": "zitadel",
        "title": "Acquire ACL workload credential",
        "action": "Obtain the configured workload token before ACL checks. Human feed readers are independently introspected.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-agent-zitadel"
      },
      {
        "stepNumber": 6,
        "from": "agent",
        "to": "postgres",
        "title": "Deduplicate and claim the issue lease",
        "action": "Check the saved investigation key and claim the tenant and issue lease in the PostgreSQL lifecycle ledger.",
        "payload": "Event deduplication key, issue key and source revision.",
        "authBoundary": "The current lease token fences later publication.",
        "stateChange": "A new eligible run holds the issue lease.",
        "observableOutcome": "Duplicate or obsolete work exits without replacing current findings.",
        "edgeId": "e-agent-pg"
      },
      {
        "stepNumber": 7,
        "from": "agent",
        "to": "acl",
        "title": "Verify workload field ACL",
        "action": "Check current source revision and workload-authorized projections.",
        "payload": "Target + bounded related evidence refs.",
        "authBoundary": "Fail-closed on denial or outage.",
        "stateChange": "None.",
        "observableOutcome": "Evidence projections permitted.",
        "edgeId": "e-agent-acl"
      },
      {
        "stepNumber": 8,
        "from": "agent",
        "to": "postgres",
        "title": "Read the permitted investigation evidence",
        "action": "Load current indexed evidence through backend projections for the authorized target and bounded related records.",
        "payload": "Authorized evidence projections and their source revisions.",
        "authBoundary": "Workload field access and current revisions remain required.",
        "stateChange": "None; evidence read.",
        "observableOutcome": "The investigator has permitted evidence for the bounded model request.",
        "edgeId": "e-agent-pg"
      },
      {
        "stepNumber": 9,
        "from": "agent",
        "to": "bedrock",
        "title": "Whole-wire admission & analysis",
        "action": "Keep full primary record; admit optional evidence only within 20k budget (6k reserve).",
        "payload": "Structured summary, possible causes, proposed checks.",
        "authBoundary": "Shared model gateway.",
        "stateChange": "Candidate finding generated.",
        "observableOutcome": "Analysis ready for fresh check.",
        "edgeId": "e-agent-bedrock"
      },
      {
        "stepNumber": 10,
        "from": "agent",
        "to": "acl",
        "title": "Fresh cited-ref release check",
        "action": "Verify every cited reference and current revision before publishing.",
        "payload": "All cited evidence refs.",
        "authBoundary": "Publication authority gate.",
        "stateChange": "Publication authorization established; persistence follows in the fenced lifecycle transaction.",
        "observableOutcome": "Authorized finding ready for fenced commit.",
        "edgeId": "e-agent-acl"
      },
      {
        "stepNumber": 11,
        "from": "agent",
        "to": "postgres",
        "title": "Persist fenced finding & lifecycle",
        "action": "Commit the finding, lifecycle state, and notification under the current issue lease/revision fence.",
        "payload": "Version-bound finding and minimal notification.",
        "authBoundary": "A stale attempt cannot overwrite a replacement worker.",
        "stateChange": "Finding persisted; lifecycle completed or stale according to current revision.",
        "observableOutcome": "Saved state becomes eligible for independently authorized feed reads.",
        "edgeId": "e-agent-pg"
      },
      {
        "stepNumber": 12,
        "from": "agent",
        "to": "sqs-intel",
        "title": "Acknowledge handled intelligence delivery",
        "action": "After durable processing returns, delete the delivery by receipt handle. Failures remain for retry.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "Handled delivery removed.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-sqsintel-agent",
        "interaction": "acknowledgement"
      },
      {
        "stepNumber": 13,
        "from": "ui",
        "to": "agent",
        "title": "Human feed polling",
        "action": "UI polls GET /v1/intelligence/workspace under human identity.",
        "payload": "Human bearer token.",
        "authBoundary": "Independent per-reader ACL check on contributing evidence.",
        "stateChange": "None (read path).",
        "observableOutcome": "The feed request requires its own reader checks; it is not a server push.",
        "edgeId": "e-ui-agent"
      },
      {
        "stepNumber": 14,
        "from": "agent",
        "to": "postgres",
        "title": "Read current saved feed candidates",
        "action": "Load saved findings, lifecycle and current source versions for the requested tenant and page.",
        "payload": "Bounded feed candidates; not yet permission to display them.",
        "authBoundary": "Backend-owned feed state; current contributing evidence must still be authorized.",
        "stateChange": "None; feed candidate read.",
        "observableOutcome": "Candidates are ready for reader-specific authorization.",
        "edgeId": "e-agent-pg"
      },
      {
        "stepNumber": 15,
        "from": "agent",
        "to": "acl",
        "title": "Authorize the human reader",
        "action": "Check the human reader against the contributing records and fields, independently of the earlier workload authorization.",
        "payload": "Reader identity, current source revisions and field requirements.",
        "authBoundary": "Denied or stale contributing evidence prevents release.",
        "stateChange": "None; read authorization.",
        "observableOutcome": "Only currently permitted cards can be returned.",
        "edgeId": "e-agent-acl"
      },
      {
        "stepNumber": 16,
        "from": "agent",
        "to": "ui",
        "title": "Return the authorized feed page",
        "action": "Return permitted cards in the response to the UI polling request.",
        "payload": "Authorized page of saved findings and pagination metadata.",
        "authBoundary": "Publication authority does not replace the human reader check.",
        "stateChange": "The browser renders the returned page.",
        "observableOutcome": "The UI displays saved investigations; no WebSocket push is implied.",
        "edgeId": "e-ui-agent"
      }
    ],
    "failureBranches": [
      "Absent relay leaves outbox intent unpublished.",
      "Absent consumer leaves work sitting in Intelligence SQS.",
      "Reported Fargate feed timeout remains unresolved in this handoff.",
      "SQS send and database commit are not atomic; a crash after send can redeliver the same event, so Agent deduplication remains necessary."
    ],
    "speakerNote": "Emphasize that each stage has a distinct observable boundary: outbox, queue, lease, finding, and feed.",
    "kind": "runtime"
  },
  {
    "id": "F06",
    "title": "F06: Intelligence detail to conversation",
    "shortTitle": "Feed to Chat",
    "summary": "Open saved investigation context through Agent, verify its evidence in Query, and open an owned conversation. Later questions use the governed answer path.",
    "trigger": "User selects an authorized feed card and starts an investigation chat.",
    "outcome": "Concise narrative with evidence links; no duplicate raw analysis dump.",
    "status": "implemented",
    "environment": "Local / Recorded Fargate",
    "evidenceRefs": [
      "EV-UI-CHECKS",
      "EV-QUERY-TESTS"
    ],
    "nodeIds": [
      "ui",
      "agent",
      "query",
      "acl",
      "postgres"
    ],
    "edgeIds": [
      "e-ui-agent",
      "e-ui-query",
      "e-query-acl",
      "e-agent-acl",
      "e-query-agent",
      "e-query-pg",
      "e-query-state"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "agent",
        "title": "Open authorized detail",
        "action": "UI requests GET /v1/intelligence/workspace/{reference}.",
        "payload": "Reference ID + human bearer token.",
        "authBoundary": "Agent reauthorizes finding inputs before release.",
        "stateChange": "None (separate PUT marks read).",
        "observableOutcome": "Detail view displays evidence, hypotheses, and checks.",
        "edgeId": "e-ui-agent"
      },
      {
        "stepNumber": 2,
        "from": "ui",
        "to": "query",
        "title": "Start investigation conversation",
        "action": "User chooses investigation conversation action; Query resolves reference under human identity.",
        "payload": "Investigation reference ID + question.",
        "authBoundary": "Independent reauthorization in Query.",
        "stateChange": "Owner-bound conversation created/linked.",
        "observableOutcome": "Bounded investigation graph executes.",
        "edgeId": "e-ui-query"
      },
      {
        "stepNumber": 3,
        "from": "query",
        "to": "agent",
        "title": "Resolve the authorized investigation",
        "action": "Query requests the Agent workspace detail endpoint with the caller bearer token to resolve the opaque investigation reference.",
        "payload": "GET /v1/intelligence/workspace/{reference}.",
        "authBoundary": "The Agent independently checks this human reader.",
        "stateChange": "None; delegated read.",
        "observableOutcome": "Query receives the permitted saved investigation context.",
        "edgeId": "e-query-agent"
      },
      {
        "stepNumber": 4,
        "from": "query",
        "to": "postgres",
        "title": "Check the current indexed evidence",
        "action": "Read the contributing indexed records and source revisions through the read-only corpus boundary.",
        "payload": "Current investigation evidence views.",
        "authBoundary": "No arbitrary browser SQL or source business writes.",
        "stateChange": "None; corpus read.",
        "observableOutcome": "Evidence revisions and fields are ready for Query authorization.",
        "edgeId": "e-query-pg"
      },
      {
        "stepNumber": 5,
        "from": "query",
        "to": "acl",
        "title": "Reauthorize the conversation evidence",
        "action": "Query verifies current source revisions and field access before making the saved investigation available in conversation context.",
        "payload": "Contributing evidence refs.",
        "authBoundary": "Saved analysis is not permanent authority.",
        "stateChange": "Governed turn saved.",
        "observableOutcome": "Concise answer with links (extra updates banner removed).",
        "edgeId": "e-query-acl"
      },
      {
        "stepNumber": 6,
        "from": "query",
        "to": "postgres",
        "title": "Open or create the owned conversation",
        "action": "Reuse or create the caller-owned investigation conversation through the backend conversation-state interface. Corpus access remains read only; conversation state has separate ownership.",
        "payload": "Opaque investigation reference and owned conversation context.",
        "authBoundary": "Fresh evidence authorization and conversation ownership checks.",
        "stateChange": "Conversation state is reused or created outside the corpus read boundary.",
        "observableOutcome": "A conversation can be linked to the investigation.",
        "edgeId": "e-query-state"
      },
      {
        "stepNumber": 7,
        "from": "query",
        "to": "agent",
        "title": "Link a newly created conversation when needed",
        "action": "For a newly created conversation, Query conditionally updates the Agent investigation conversation link using the same human identity. Existing links are reused.",
        "payload": "PUT /v1/intelligence/workspace/{reference}/conversation when needed.",
        "authBoundary": "Expected previous link and reader ownership remain enforced.",
        "stateChange": "The investigation references the permitted conversation.",
        "observableOutcome": "This optional link operation does not write source business records.",
        "edgeId": "e-query-agent"
      },
      {
        "stepNumber": 8,
        "from": "query",
        "to": "ui",
        "title": "Return the investigation conversation",
        "action": "Return the authorized conversation view to the browser. A later question follows the governed answer path; opening a conversation alone does not require generation.",
        "payload": "Conversation view and saved messages.",
        "authBoundary": "Query rechecks the conversation and investigation access.",
        "stateChange": "The browser opens the conversation.",
        "observableOutcome": "The user can ask a grounded follow-up question.",
        "edgeId": "e-ui-query"
      }
    ],
    "failureBranches": [
      "Read markers, retry, and reanalysis are protected application-state operations, separate from source business writes."
    ],
    "kind": "runtime"
  },
  {
    "id": "F07",
    "title": "F07: Explorer and Analytics",
    "shortTitle": "Explorer & Analytics",
    "summary": "Capability-scoped browsing and server-computed aggregates rendered with ECharts.",
    "trigger": "User opens Data Explorer or Analytics Studio.",
    "outcome": "Authorized rows, pagination/coverage, and server-computed charts.",
    "status": "implemented",
    "environment": "Local / Recorded Fargate",
    "evidenceRefs": [
      "EV-UI-CHECKS"
    ],
    "nodeIds": [
      "ui",
      "query",
      "acl",
      "postgres"
    ],
    "edgeIds": [
      "e-ui-query",
      "e-query-acl",
      "e-query-pg"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "query",
        "title": "Discover capabilities",
        "action": "UI fetches eligible sources, resource types, fields, and operations.",
        "payload": "Bearer token.",
        "authBoundary": "Discovery failure is unavailable/partial, never zero resources.",
        "stateChange": "None.",
        "observableOutcome": "Filter builders populate with allowed fields.",
        "edgeId": "e-ui-query"
      },
      {
        "stepNumber": 2,
        "from": "ui",
        "to": "query",
        "title": "Submit typed search / aggregate",
        "action": "Send typed filters, projections, dimensions, or measures.",
        "payload": "Structured JSON contract (never raw SQL).",
        "authBoundary": "Validated against current catalog and ACL.",
        "stateChange": "None.",
        "observableOutcome": "Typed request admitted for governed execution.",
        "edgeId": "e-ui-query"
      },
      {
        "stepNumber": 3,
        "from": "query",
        "to": "acl",
        "title": "Authorize requested records & fields",
        "action": "Apply capability, tenant, record, and field authorization to the typed workspace request; revalidate permitted results before release.",
        "payload": "Current caller and source-bound field requirements.",
        "authBoundary": "Search and aggregates cannot expose unauthorized fields or records.",
        "stateChange": "None.",
        "observableOutcome": "Only authorized inputs contribute to the result.",
        "edgeId": "e-query-acl"
      },
      {
        "stepNumber": 4,
        "from": "query",
        "to": "postgres",
        "title": "Execute governed read",
        "action": "Run read-only corpus query and compute exact aggregates server-side.",
        "payload": "Typed compiled filter SQL.",
        "authBoundary": "Read-only pool.",
        "stateChange": "None.",
        "observableOutcome": "Rows + coverage or aggregate buckets returned.",
        "edgeId": "e-query-pg"
      },
      {
        "stepNumber": 5,
        "from": "query",
        "to": "ui",
        "title": "Render records or analytics",
        "action": "Explorer renders authorized records; Analytics Studio renders server-computed aggregate values through ECharts.",
        "payload": "Server-computed series.",
        "authBoundary": "Charts never invent missing measurements.",
        "stateChange": "View updated.",
        "observableOutcome": "Explorer table or Studio chart displayed.",
        "edgeId": "e-ui-query"
      }
    ],
    "failureBranches": [
      "Missing capability discovery must report unavailable/partial rather than claiming the user has zero resources."
    ],
    "kind": "runtime"
  },
  {
    "id": "F08",
    "title": "F08: Live Query evaluation",
    "shortTitle": "Live Evaluation",
    "summary": "Explicit signed-in operator canary run with delegated identity and sanitized tenant reports.",
    "trigger": "Authorized operator submits POST /v1/eval/runs with approved_live mode.",
    "outcome": "Sanitized HTTP status, response presence, and latency report.",
    "status": "gated",
    "environment": "Local live_query factory (signed-in run unverified)",
    "evidenceRefs": [
      "EV-EVAL-ADAPTER",
      "GATE-EVAL-LIVE-RUN"
    ],
    "nodeIds": [
      "ui",
      "eval",
      "query",
      "eval-files"
    ],
    "edgeIds": [
      "e-ui-eval",
      "e-eval-query",
      "e-eval-files"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "eval",
        "title": "Request approved_live run",
        "action": "Operator triggers POST /v1/eval/runs with explicit mode and idempotency key.",
        "payload": "mode=approved_live, profile/model match required.",
        "authBoundary": "Requires tenant + AI_EVALUATION_OPERATOR role.",
        "stateChange": "Job reservation checked.",
        "observableOutcome": "Request enters auth guard.",
        "edgeId": "e-ui-eval"
      },
      {
        "stepNumber": 2,
        "from": "eval",
        "to": "query",
        "title": "Delegate identity check",
        "action": "Evaluation calls Query GET /v1/identity with caller bearer token.",
        "payload": "Isolated request-context token.",
        "authBoundary": "No redirects or env proxies; fixed loopback origin.",
        "stateChange": "None.",
        "observableOutcome": "Trusted tenant and fresh roles returned.",
        "edgeId": "e-eval-query"
      },
      {
        "stepNumber": 3,
        "from": "eval",
        "to": "query",
        "title": "Execute generic canaries",
        "action": "Submit versioned canaries (\"Hello\" and \"Thank you\") against live Query.",
        "payload": "live-query-http-canary / 1.0.0.",
        "authBoundary": "Timeouts/errors remain failures.",
        "stateChange": "Observations recorded.",
        "observableOutcome": "HTTP status, response presence, elapsed latency.",
        "edgeId": "e-eval-query"
      },
      {
        "stepNumber": 4,
        "from": "eval",
        "to": "eval-files",
        "title": "Persist sanitized report",
        "action": "Write atomic sanitized JSON, run lookup and idempotency indexes through the configured tenant FileReportStore directory. Mounting and durability depend on deployment.",
        "payload": "No raw answers, private errors, or bearer tokens.",
        "authBoundary": "Tenant-scoped FileReportStore.",
        "stateChange": "Report persisted.",
        "observableOutcome": "Completed / failed / replayed status returned.",
        "edgeId": "e-eval-files"
      }
    ],
    "failureBranches": [
      "Canaries do NOT qualify retrieval quality, overall model accuracy, provider cost, or internal plans.",
      "Readiness and synthetic adapter tests do not prove a signed-in live run happened."
    ],
    "kind": "runtime"
  },
  {
    "id": "F09",
    "title": "F09: Operational diagnosis",
    "shortTitle": "Ops Diagnosis",
    "summary": "Operator diagnostic checklist, not one automated application request: correlate health, logs, queues, outbox, and lifecycle.",
    "trigger": "User reports a symptom with request ID, route, and timestamp (no private content).",
    "outcome": "Evidence for an operator to identify the failing boundary; this checklist does not apply a fix.",
    "status": "implemented",
    "environment": "Local / Recorded Fargate",
    "evidenceRefs": [
      "EV-LOCAL-INTEL",
      "GATE-FARGATE-FEED"
    ],
    "nodeIds": [
      "ui",
      "query",
      "agent",
      "ing-rel",
      "sqs-intel",
      "efs"
    ],
    "edgeIds": [],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "query",
        "title": "Capture safe symptom metadata",
        "action": "Record request_id, service, route, status, and timestamp. Redact tokens and bodies.",
        "payload": "request_id=demo-request-001.",
        "authBoundary": "Public docs are not an operator console.",
        "stateChange": "None.",
        "observableOutcome": "Correlation handle ready."
      },
      {
        "stepNumber": 2,
        "from": "ui",
        "to": "efs",
        "title": "Inspect structured logs & health",
        "action": "An authorized operator inspects health endpoints and protected log-reader access; CloudWatch and EFS are separate operational evidence sources.",
        "payload": "Read-only log-reader mount.",
        "authBoundary": "Operational log access uses the UI log endpoint and deployment-specific controls, not the Query answer API.",
        "stateChange": "None.",
        "observableOutcome": "Failing service/worker boundary located."
      },
      {
        "stepNumber": 3,
        "from": "ing-rel",
        "to": "sqs-intel",
        "title": "Check queue / outbox / lifecycle",
        "action": "Separate unpublished outbox, visible/inflight/age in SQS, consumer attempt, lease/revision, and ACL outcome.",
        "payload": "Operational counts only.",
        "authBoundary": "No automatic DLQ purge or source write.",
        "stateChange": "None.",
        "observableOutcome": "Root boundary isolated (not guessed)."
      }
    ],
    "failureBranches": [
      "For feed listing timeouts, inspect SQL/pool and ACL latency separately from generation and vector retrieval.",
      "Cross-region vector DB latency remains an unproven hypothesis for the reported Fargate timeout."
    ],
    "kind": "checklist"
  },
  {
    "id": "F10",
    "title": "F10: Build and release provenance",
    "shortTitle": "Build & Release",
    "summary": "Recorded build/release procedure: hashed wheels, offline installs and immutable digests; not a newly executed deployment.",
    "trigger": "Approved build in CodeBuild using prepared first-party wheels.",
    "outcome": "Traceable immutable image digest deployed under authorized operator identity.",
    "status": "configured",
    "environment": "Historical build handoff; current acceptance tracked separately",
    "evidenceRefs": [],
    "nodeIds": [
      "platform",
      "edge",
      "ui"
    ],
    "edgeIds": [],
    "steps": [
      {
        "stepNumber": 1,
        "from": "platform",
        "to": "platform",
        "title": "Verify wheels & resolve locks",
        "action": "Check first-party wheel hashes against frozen manifest and resolve per-service Linux locks.",
        "payload": "Approved torch 2.15.0+cpu exception; GPU deps rejected.",
        "authBoundary": "Bypasses CodeArtifact in approved build path.",
        "stateChange": "SHA-256 requirements locks produced.",
        "observableOutcome": "Ready for offline Docker build.",
        "isInternal": true
      },
      {
        "stepNumber": 2,
        "from": "platform",
        "to": "platform",
        "title": "Offline install & import smoke",
        "action": "Docker installs with --require-hashes offline, runs pip check, and import-smokes entry modules.",
        "payload": "UI uses npm ci with unchanged package-lock.json.",
        "authBoundary": "Secrets never baked into images.",
        "stateChange": "Verified image built.",
        "observableOutcome": "Build passes (distinct from runtime acceptance).",
        "isInternal": true
      },
      {
        "stepNumber": 3,
        "from": "platform",
        "to": "platform",
        "title": "Push digest & deploy",
        "action": "In the recorded release procedure, an authorized operator deploys immutable ECR digests with runtime secrets; this demo performs no deployment.",
        "payload": "CodeBuild does not hold broad deployment rights.",
        "authBoundary": "Separate operator identity.",
        "stateChange": "Task updated.",
        "observableOutcome": "Startup, readiness, denial, and workflows verified separately.",
        "isInternal": true
      }
    ],
    "failureBranches": [
      "A successful image build does not imply functional acceptance or healthy source/ACL/provider access."
    ],
    "kind": "procedure"
  },
  {
    "id": "F11",
    "kind": "runtime",
    "title": "F11: Scheduled Ingestion",
    "shortTitle": "Scheduled Ingestion",
    "summary": "A separate scheduler is an alternative producer for the same ingestion FIFO.",
    "trigger": "A separate scheduler is an alternative producer for the same ingestion FIFO.",
    "outcome": "Bounded result with explicit failure behavior.",
    "status": "configured",
    "environment": "Source-reviewed configuration; not a live connectivity assertion",
    "evidenceRefs": [
      "Implementation connection reference"
    ],
    "nodeIds": [
      "scheduler",
      "sqs-ing",
      "ing-con"
    ],
    "edgeIds": [
      "e-scheduler-sqs",
      "e-sqs-con"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "scheduler",
        "to": "scheduler",
        "title": "Select due source",
        "action": "Build a deterministic tenant/source/time-window event identity and minimal incremental envelope.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "isInternal": true
      },
      {
        "stepNumber": 2,
        "from": "scheduler",
        "to": "sqs-ing",
        "title": "Publish scheduled trigger",
        "action": "Send to the durable FIFO. Retry publication without bypassing the queue.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-scheduler-sqs"
      },
      {
        "stepNumber": 3,
        "from": "sqs-ing",
        "to": "ing-con",
        "title": "Deliver to consumer",
        "action": "Continue through F02 identity, durable execution, status projection and acknowledgement.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-sqs-con"
      }
    ],
    "failureBranches": [
      "Use one scheduling authority; external EventBridge/Lambda is an alternative.",
      "The scheduler does not execute connectors or write corpus jobs."
    ]
  },
  {
    "id": "F12",
    "kind": "runtime",
    "title": "F12: Operations Logs",
    "shortTitle": "Operations Logs",
    "summary": "Cloud log browsing uses the private reader; optional diagnosis is a separate Query action.",
    "trigger": "Cloud log browsing uses the private reader; optional diagnosis is a separate Query action.",
    "outcome": "Bounded result with explicit failure behavior.",
    "status": "configured",
    "environment": "Source-reviewed configuration; not a live connectivity assertion",
    "evidenceRefs": [
      "Implementation connection reference"
    ],
    "nodeIds": [
      "ui",
      "query",
      "zitadel",
      "log-reader",
      "efs",
      "bedrock"
    ],
    "edgeIds": [
      "e-ui-query",
      "e-query-zitadel",
      "e-ui-logs",
      "e-reader-files",
      "e-query-log-files",
      "e-query-bedrock"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "ui",
        "to": "query",
        "title": "Authorize cloud operations access",
        "action": "Gateway auth_request invokes Query /internal/ops-authorize before forwarding the log read.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-ui-query"
      },
      {
        "stepNumber": 2,
        "from": "query",
        "to": "zitadel",
        "title": "Validate operations caller",
        "action": "Validate current identity and the required operations role; deny unauthorized access.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-query-zitadel"
      },
      {
        "stepNumber": 3,
        "from": "ui",
        "to": "log-reader",
        "title": "Forward allowlisted log read",
        "action": "After authorization, gateway forwards /ui-logs-api/logs or /insights and strips Authorization and Cookie. Local Vite uses its own logging adapter.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-ui-logs"
      },
      {
        "stepNumber": 4,
        "from": "log-reader",
        "to": "efs",
        "title": "Read scoped log files",
        "action": "Read the configured shared log directory through the read-only mount and return bounded results.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-reader-files"
      },
      {
        "stepNumber": 5,
        "from": "ui",
        "to": "query",
        "title": "Optionally request diagnosis",
        "action": "Separate POST /v1/log-intelligence/diagnose repeats Query identity and role checks.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-ui-query"
      },
      {
        "stepNumber": 6,
        "from": "query",
        "to": "efs",
        "title": "Collect correlated diagnosis evidence",
        "action": "Query directly reads its configured log files, bounds correlated evidence and computes deterministic metrics; it does not call the reader HTTP API.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-query-log-files"
      },
      {
        "stepNumber": 7,
        "from": "query",
        "to": "bedrock",
        "title": "Optionally analyze admitted log evidence",
        "action": "Use the bounded shared gateway when diagnosis invokes generation.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-query-bedrock"
      },
      {
        "stepNumber": 8,
        "from": "query",
        "to": "ui",
        "title": "Return scoped diagnosis",
        "action": "Return diagnosis with coverage and partial-failure information.",
        "payload": "Minimal scoped request or result. Credentials remain private.",
        "authBoundary": "Existing tenant, role and field authorization applies.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Success or explicit bounded failure.",
        "edgeId": "e-ui-query"
      }
    ],
    "failureBranches": [
      "Reader remains private behind the authenticated gateway.",
      "A local directory does not prove cloud mount availability.",
      "Diagnosis and log browsing have separate authorization checks."
    ]
  },
  {
    "id": "F13",
    "kind": "runtime",
    "title": "F13: Queued ACL synchronization",
    "shortTitle": "ACL Synchronization",
    "summary": "Conditional ACL-delta branch of the ingestion consumer; separate from content indexing.",
    "trigger": "FIFO delivers message_type=acl_delta with acl_sync configured.",
    "outcome": "ACL durably acknowledges handling before consumer deletes delivery.",
    "status": "configured",
    "environment": "Configured capability; does not prove an active event producer",
    "evidenceRefs": [
      "src/eai_ingestion_worker/acl_sync.py",
      "src/eai_ingestion_worker/queueing.py"
    ],
    "nodeIds": [
      "sqs-ing",
      "ing-con",
      "zitadel",
      "acl",
      "postgres"
    ],
    "edgeIds": [
      "e-sqs-con",
      "e-con-zitadel",
      "e-con-acl-sync",
      "e-acl-zitadel",
      "e-acl-pg"
    ],
    "steps": [
      {
        "stepNumber": 1,
        "from": "sqs-ing",
        "to": "ing-con",
        "title": "Dispatch ACL delta branch",
        "action": "Recognize the ACL envelope and maintain delivery visibility; do not run content indexing.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-sqs-con"
      },
      {
        "stepNumber": 2,
        "from": "ing-con",
        "to": "zitadel",
        "title": "Get workload credential",
        "action": "Obtain configured workload credential. Explicit local-token mode is an alternative.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-con-zitadel"
      },
      {
        "stepNumber": 3,
        "from": "ing-con",
        "to": "acl",
        "title": "Forward scoped ACL event",
        "action": "POST /v1/access/events:ingest; require success and exactly one durable processed, duplicate or DLQ outcome.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-con-acl-sync"
      },
      {
        "stepNumber": 4,
        "from": "acl",
        "to": "zitadel",
        "title": "Authenticate event sender",
        "action": "Apply configured incoming workload authentication.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-acl-zitadel"
      },
      {
        "stepNumber": 5,
        "from": "acl",
        "to": "postgres",
        "title": "Apply durable ACL handling",
        "action": "Use configured persistent ACL policy storage and version/revocation rules.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-acl-pg"
      },
      {
        "stepNumber": 6,
        "from": "acl",
        "to": "ing-con",
        "title": "Return durable acknowledgement",
        "action": "Return typed handling outcome; consumer validates counts before queue deletion.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-con-acl-sync"
      },
      {
        "stepNumber": 7,
        "from": "ing-con",
        "to": "sqs-ing",
        "title": "Delete acknowledged ACL delivery",
        "action": "Delete by receipt handle only after durable ACL acknowledgement.",
        "payload": "Tenant/source-bound minimal ACL delta; no source record body.",
        "authBoundary": "Configured workload authentication and event/resource scope checks.",
        "stateChange": "No source business-record write.",
        "observableOutcome": "Durable acknowledgement or explicit failure.",
        "edgeId": "e-sqs-con",
        "interaction": "acknowledgement"
      }
    ],
    "failureBranches": [
      "Missing configuration rejects this branch.",
      "Malformed, mismatched, timed-out or rejected acknowledgement retains the delivery.",
      "No additional event producer is inferred from this consumer capability."
    ]
  }
];

export const FLOW_BY_ID: Record<string, FlowRecord> = Object.fromEntries(FLOWS.map((flow) => [flow.id, flow]));
