# Content readability and audience understanding review

Reviewed 29 December 2026 against local `eai-documents` revision `0fa39ba`.

The findings below describe the original review baseline. The subsequent [content improvements and validation](CONTENT_IMPROVEMENTS.md) record the implemented changes and current checks.

## Assessment

The site has substantial technical reference material and a thoughtful explanation of evidence and limitations. It is not yet consistently effective as client-facing documentation for executives, engineering leads, and architects. Its main weakness is the order and framing of information: readers often meet implementation terminology before they understand the problem, the result, or the decision it supports.

This is an editorial assessment based on current source content, routes, data and supporting repository reports. It is not a measured comprehension study with representative users. No numerical readability or audience-success score is claimed.

| Audience | Current usefulness | Main comprehension gap |
| --- | --- | --- |
| Executives and client sponsors | Business Value provides a useful starting point; Home gives a broad capability inventory. | No short decision brief tying the problem, intended benefit, present evidence, adoption conditions and next decision together. |
| Engineering leads | Ownership contracts, failure behavior and troubleshooting are useful. | Delivery implications are scattered: operating responsibilities, external dependencies, qualification work and production gaps must be assembled across pages. |
| Architects | Service boundaries, data ownership, connection references and trade-offs provide the strongest material. | Technical density remains high; current, conditional and historical topology need clearer framing. Technology alternatives sometimes read as contrasts with unsafe designs rather than balanced architecture decisions. |
| Client users and analysts | Synthetic examples and Business Value explain useful investigation decisions. | Capability descriptions frequently use backend vocabulary, and there is no coherent task guide explaining what to ask, how to verify an answer, and what an unavailable or incomplete result means. |

## Findings in priority order

### 1. The first explanation inventories features before establishing the problem and outcome

**Priority: high.** `src/pages/HomeAndOverview.tsx:98` introduces conversational answers, Intelligence Feed, Data Explorer, Analytics Studio, AI log analysis, observability and access checks in one sentence. The conceptual chain adds “SN”, “SQS”, “pgvector”, “ACL” and “Bedrock”. The capability cards then introduce “fenced findings”, “typed filters”, “explicit coverage” and “atomic outbox”.

Even experienced architects must first learn the product's vocabulary. Executives must infer the operational problem from the feature list. Technical expertise does not remove the need for a clear explanation.

Suggested opening:

> Enterprise AI helps operations teams investigate issues using information from their connected business systems. It brings cited answers, background findings, record search and analytics into one workspace. Teams can inspect the supporting evidence and decide what to check next. Access checks restrict the records and fields each reader can see.

Follow with a short, separate scope statement:

> This documentation uses synthetic examples. Recorded local checks support specific implementation claims; business benefits and broader production readiness still require validation.

Keep the feature inventory below this explanation. Introduce vendor and protocol names in the architecture sections.

### 2. There is no explicit reading path for each audience

**Priority: high.** Navigation groups pages by technical subject. It does not explain where an executive, delivery lead or architect should start, what question each page answers, or how much depth is needed.

Recommended entry paths using existing material:

| Reader's question | Suggested sequence | What should be clear at the end |
| --- | --- | --- |
| Is this useful to our organization? | Executive brief → Business Value → Evidence → Pilot decision | Target problem, intended outcomes, evidence limits, adoption risks and proposed next decision. |
| What would our team need to deliver and operate? | Capability overview → Services → Observability → Deployment → Roadmap | Ownership, integrations, failure handling, operational responsibilities and remaining acceptance work. |
| Does the architecture meet our constraints? | Architecture overview → Data ownership → Security → Service contracts → Technology decisions | Trust boundaries, data movement, source authority, read/write ownership, failure assumptions and trade-offs. |
| How would an analyst use it? | One incident example → Answer verification → Feed follow-up → Explorer/Analytics → Access limitations | The task, useful input, expected output, evidence checks and human next step. |

A short “Start here” section can establish these paths without duplicating every page. Each technical page should begin with purpose, user-visible result and key constraint, followed by reference details.

### 3. A few prominent claims weaken credibility

**Priority: high.**

* `HomeAndOverview.tsx:397`: “Ready to scale” sits above content that describes independent services as a proposed scale path. The Roadmap still calls for load testing, capacity evidence and high availability. Replace with “Governance controls and a proposed scale path”, or another claim supported by the recorded evidence.
* `HomeAndOverview.tsx:68`: “prevent duplicate deliveries” is inaccurate. SQS can redeliver messages; the controls are intended to handle repeat processing safely and prevent stale publication. Suggested wording: “Job identifiers help recognize repeated messages. Leases and revision checks prevent obsolete workers from publishing current findings.”
* The homepage source label “Active” needs an environment/date qualifier. The site has no live connections and cannot establish current connector health. “Configured in the recorded environment” communicates the evidence boundary more accurately.
* Security's “Key Guarantee” table and Guardrails' “Every major control” introduction sound broader than the scoped evidence. Prefer “Control behavior” and “Documented controls”, with the applicable environment and verification scope.

These are claim-precision findings. They do not establish a defect in the underlying authorization implementation.

### 4. Status labels are not sufficiently explained where clients encounter them

**Priority: high.** `StatusBadge.tsx` renders Implemented, Configured, Verified, Gated and Proposed without an explanation. Service headers can show “Verified”, while the evidence page makes clear that checks are historical and scoped. Guardrails also use Read-only and Not configured, which describe different dimensions from test status.

Provide a visible legend and attach evidence scope to important claims:

| Label | Reader-facing meaning |
| --- | --- |
| Implemented | The capability exists in the reviewed code; this alone does not establish operational acceptance. |
| Configured | Settings are recorded for a named environment; this alone does not establish current health. |
| Verified within scope | Named checks passed on a stated date/revision in a stated environment. |
| Gated | A stated condition or acceptance check remains before the capability can be relied on for the intended use. |
| Proposed | Future work that is not presented as delivered. |

Treat read-only behavior as a boundary, not a maturity grade. Distinguish implementation status, deployment configuration and validation evidence rather than suggesting they form one certification ladder.

### 5. Reference detail needs a plain-language explanation first

**Priority: medium.** The service ownership table is useful, but service summaries and Guardrails open with dense internal terms. Guardrail titles include “Bounded Identity Cache TTL & Fresh Recheck Bypass” and “Workload Delegation & HMAC Principal Assertions”. The Security introduction uses “controlled model egress” and “reviewed release” without explaining the user consequence.

Use two layers: a descriptive title and explanation, then the exact mechanism. Preserve the technical contracts for engineering readers.

| Current expression | Suggested first explanation |
| --- | --- |
| Fenced findings | Findings are tied to a source version; older work cannot replace current findings. |
| Fresh field-level ACL | The system checks which fields this reader may see before returning protected information. |
| Fail closed | If a required permission check cannot complete, protected information is withheld. |
| Model egress | What information may be sent to the AI provider, under the configured policy. |
| Atomic outbox | The data update and its pending event are saved together, so a crash does not lose the intent to start background work. |
| Whole-wire budget | The model request limit includes instructions, evidence, schemas and reserved answer space. |
| Bounded Identity Cache TTL & Fresh Recheck Bypass | Keep cached identity checks short and recheck identity for sensitive operations. |
| Reviewed release | Return an answer only after the configured evidence and permission checks. “Review” here does not imply human approval. |

The existing glossary helps, but readers should not have to leave the main explanation repeatedly. Expand an acronym at first use and explain why the mechanism matters. Reserve exact headers, token lengths, cache formulas and class names for implementation details.

### 6. Evidence is responsibly scoped but difficult for a client to assess

**Priority: medium.** `src/data/evidence.ts` uses placeholders such as “Recorded UI revision” and “Revision/date not specified in handoff summary”. Source report names appear as text, and some are described as private editorial sources. A client cannot inspect them in the published static site.

The reviewed workspace does contain better provenance for some entries: `ANSWER_CLARITY.md` is dated 27 December 2026 and records the Query suite's 2,479 passes, 30 skips and 95.05% coverage. `NORMAL_LOCAL_STACK.md` is dated 28 December 2026. These dates should be carried into the relevant evidence entries after mapping each claim to its source; unknown revision identifiers should remain explicitly unknown.

For client-facing evidence, provide an approved sanitized summary containing check purpose, date, environment, result and limits. State when supporting detail is private. Do not publish private operational reports automatically.

Translate counts into their meaning: “These checks exercise implementation behavior in the recorded environment. They do not establish diagnostic accuracy, business savings or current production health.” Preserve the detailed counts for technical readers.

### 7. The user story is fragmented across pages

**Priority: medium.** Business Value uses DEMO-101 while the homepage uses INC-101. Both are synthetic, but the reader must infer whether they describe the same example. The capability list mixes user tasks, backend processing, security controls and operations tooling at the same level. “Field-Level ACL & Canaries” combines two different concerns. “AI Log Analysis” links to Observability, whose opening mainly explains log storage and troubleshooting.

Use one clearly identified synthetic incident across the introductory journey:

1. The analyst sees a checkout-timeout report.
2. They ask for the symptom and recent change.
3. The answer cites permitted source evidence and labels possible causes as unconfirmed.
4. A background finding offers additional investigation context, subject to current access checks.
5. The analyst verifies metrics or logs and chooses the next diagnostic check.
6. Remediation and confirmed resolution follow the organization's existing operational process.

Explain each capability with the same four questions: Who uses it? What task does it support? What does the reader receive? What must they still verify?

Group capabilities into user work, trust controls, and operating/integration capabilities. Add an explicit distinction between AI log diagnosis and collecting/browsing logs. Explain whether a flow is automatic, conditional, or an operator task before its detailed steps.

### 8. Navigation and stale wording interrupt comprehension

**Priority: medium.** These findings are established from current source routes, not successful browser interaction:

* Footer “Overview” links to `/overview`, which `App.tsx` does not handle; it reaches the unknown-page branch.
* `DemoPage` contains a five-minute and twelve-minute guided presentation, but `App.tsx` maps `/demo` to `FlowsPage`. The guided component is not imported into the app. This removes an existing aid for understanding the product story. Decide whether to restore it or deliberately retire its content and links.
* Search says F01–F10, while the current data defines F01–F13. Its results are built from all flows, so the label understates coverage.
* Architecture says to start with a walkthrough but defaults to the detailed map. The walkthrough links are useful; make the introductory path and default consistent with the intended audience.
* Earlier UI/workspace review reports describe Overview and Guided Walkthrough behavior that does not match the present routes. Treat those reports as historical checks rather than current acceptance evidence.

## Content worth preserving

* Business Value connects operational friction, mechanism, example, human decision, boundary and measurement. Use this as the editorial pattern elsewhere.
* It explicitly avoids claiming measured MTTR, cost or handling-time improvements without a pilot.
* The distinction between evidence, unconfirmed hypotheses and human remediation is valuable and should remain prominent.
* Service ownership, read-only corpus access, backend-only PostgreSQL, current field authorization and source authority are clearly represented in the reference material.
* Architecture explains that dependency maps differ from execution order, and flow content distinguishes operator procedures from runtime operations.
* Technology entries acknowledge trade-offs. Strengthen the alternatives with the conditions under which a credible alternative would fit, rather than implying that the choice is simply between the current design and bypassing safeguards.

## Suggested acceptance check with representative readers

After editorial changes, use an executive/client sponsor, an engineering lead and an architect who did not write the site. Let each read independently, then explain the following in their own words:

1. What problem does Enterprise AI address, and for whom?
2. What can a user do, and what remains a human operational action?
3. How are evidence, possible causes and confirmed outcomes distinguished?
4. Why might two users receive different information about the same issue?
5. What is implemented, what has been checked, and what remains open?
6. What evidence would be needed before their organization could rely on it?

Additionally, ask the engineering lead to identify service ownership and first diagnostic steps for an unavailable feed. Ask the architect to trace one answer and one background investigation, identify data/write boundaries, and explain the shared-task deployment limits. Ask the executive to describe a pilot objective and the decision that pilot would support.

Record their answers, mistaken interpretations and pages used. Set audience acceptance criteria before conducting the sessions. This review has not run those sessions and does not claim user comprehension is proven.

## Actual validation and scope

* `npm run build`: passed TypeScript and production build using existing dependencies; 1,612 modules transformed. Vite reported a non-failing JavaScript chunk-size warning.
* `node --test tests/*.test.mjs`: 26 passed, 0 failed. These checks cover diagram/connection semantics and static release properties, not editorial comprehension or route completeness.
* Content reviewed across Home, Business Value, Architecture/Services, Flows, Technology, Security, Guardrails, Observability, Deployment, Validation, Roadmap, Glossary, Search and the dormant guided-demo content.
* Required roadmap, dependency inventory and framework evaluation documents were consulted; selected evidence claims were cross-checked with their local reports. This was not a complete backend implementation audit or external provider fact check.
* Local preview attempts timed out in the in-app browser and native Chrome. No successful current visual, responsive or browser-interaction acceptance is claimed. Earlier browser reports were not reused as new results.
* Review-only deliverable: this report. Application copy and behavior were not edited. No dependency installation/upgrade, backend changes, source writes, queue operations or deployment was performed.

Recommended next step: correct claim precision and broken reading paths, then add a short audience-oriented introduction and rewrite the first layer of each page around purpose, result, evidence and limits. Retain the detailed engineering material underneath.
