# Product website review and self walkthrough

29 December 2026. Reviewed the current public page templates and supporting content against the owner's product website requirements. This continues the earlier content and presentation work; it does not replace the backend acceptance roadmap.

## Page ownership and sequence

| Page | Product role and review result |
| --- | --- |
| Home | Product purpose → concise intended outcomes → capabilities → operating boundaries → technical references. Replaced the full Business Value explorer with short linked previews so the detailed measurement plan has one home. Removed the repeated deployment specifications and the feature list suggesting worker autoscaling and high availability. |
| Business Value | Use case → decision support → human responsibility → quality questions → pilot measures. Removed the repeated incident journey and linked to the self walkthrough. Replaced the unmeasured promise of less investigation effort with bringing context together. |
| Self walkthrough | Situation → five reader actions → optional scenarios → illustrative analytics. Replaced the timed presentation script, speaker guidance and technical presentation modes. Each step states a question, what to do, what to check and a link to the implementation. Progress is reading progress, not a completed live investigation. |
| Architecture | Purpose and trust boundaries → system map and operation paths → layers and data ownership → downloadable and connection references. Kept technical detail and removed a repeated boundary paragraph from the path explanation. |
| Services | Relationship between services → selected service purpose, result and boundary → full reference. Replaced the four detailed contract previews with concise product role and boundary cards. |
| Six service references | Purpose in the header → user result and operating boundary → execution → ownership and interfaces → related flows. Removed the repeated purpose card. Kept contracts, trace steps, API references, storage ownership and failure behavior. |
| Technology | Design roles → categories → tool reasoning and alternatives → model constraints. Qualified the Fargate alternative comparison: deployment choices provide capacity controls only when configured and tested, with operating responsibilities. |
| Security | Reader boundary → checks and terms → technical controls → deployment limits. Reworded the broad absence of secrets as a deployment responsibility rather than an all-environment guarantee. Detailed enforcement remains in Guardrails. |
| Guardrails | Control status → category → purpose and behavior → implementation, failure and evidence. Corrected stale local activity wording, an absolute client-secret claim and the outdated health-only evaluation statement. The 28 mechanisms and their technical parameters remain. |
| Deployment | Adoption responsibilities → recorded layout and role comparison → capacity qualification → wiring and release procedure. Added workload questions and measurements for concurrency, queue work and service placement. No supported user count, request rate or growth curve is established by the recorded evidence. |
| Operations | Failing stage → logs versus AI diagnosis → symptom and evidence reference → recovery verification. Reviewed as an operator reference; no performance or automatic recovery promise added. |
| Validation | Status meanings → scoped results and limitations → expandable provenance → next acceptance decisions. Removed the second list repeating evidence card limitations. Linked business measurement, deployment qualification and roadmap work to their owning pages. |
| Roadmap | Recorded baseline → open acceptance → candidate engineering work. Replaced wording that could imply delivered independent scaling or availability with evaluation and workload validation. No delivery date or capacity gain is committed. |
| Glossary | Practical meaning → mechanism → related topic. Retained as a reference rather than repeating the product overview. |
| Flow Explorer | Select an operation → trigger and outcome → ordered steps → technical fields and failures. Retained as an illustrative implementation reference; no live execution is implied. |

Related summaries and links remain where a reader needs context. The duplication removed is repeated full explanations and presenter material, not necessary interface contracts or permission boundaries.

## Claim corrections

The copy distinguishes intended benefits, scoped historical checks and candidate engineering options. No measured cost saving, handling-time improvement, diagnostic accuracy, automatic scaling, high availability or production certification is inferred from architecture choices or passing tests.

Home now says that volume does not automatically add capacity. Deployment explains that additional workers or separate tasks are options to evaluate after measuring bottlenecks, limits, retry behavior and recovery. Roadmap calls for evaluation and validation instead of describing independent scaling and availability as an expected result. The technology comparison states the configuration and operating work involved.

These are documentation claim corrections. They do not establish new capacity measurements or certify every backend implementation and deployment claim. Existing concrete permission, ownership and request-budget contracts have been retained.

## Self walkthrough behavior

The canonical URL is `#/walkthrough`; `#/demo` remains a compatibility alias. Steps can be selected directly and shared as `#/walkthrough?step=1` through `step=5`. Invalid step values open the first step. Moving between steps updates the URL in place, avoiding a jump to the top of the page. Navigating to a linked flow and returning can restore the shared step URL.

The five steps cover framing the question, inspecting evidence, checking permission and freshness, following a background finding, and selecting a human diagnostic check. Optional scenarios and fabricated analytics remain clearly labelled. There is no presentation script, speaker guidance, five minute schedule or twelve minute mode in the delivered content.

## UI consistency and actual validation

The shared homepage grid and gradient variables remain the background source for Home, reference headers and the page backdrop. The walkthrough uses the same blue selection state, rounded cards, tinted evidence surfaces, typography, spacing and responsive grid system. Added paired result cards and responsive walkthrough navigation; diagrams and arrow geometry are unchanged.

* `npm run typecheck`: passed.
* Final `npm run build`: passed; 1,617 modules transformed. Main JavaScript 565.35 kB minified / 165.41 kB gzip; CSS 77.84 kB / 15.04 kB gzip. The existing nonfatal JavaScript chunk warning remains.
* `node --test tests/*.test.mjs`: 27 passed, 0 failed, 0 skipped. The rendered route test now covers 43 route states, including all five walkthrough selections, three invalid-step fallbacks and both legacy page aliases.
* Rendering checks verify internal destinations, content sequence, selected walkthrough content, retirement of presenter wording and the removal of the full Business Value explorer from Home. Existing diagram semantics, source references, SVG exports and static release checks pass.
* `git diff --check`: passed after removing an extra blank line at the evidence file end.
* Local preview page, JavaScript and stylesheet returned HTTP 200. Served assets contain the self walkthrough, qualified capacity copy and shared grid and walkthrough styles; presenter script wording is absent.
* Package manifest SHA-256 remains `1b9085f522b6ae66cb17aac5ae460796245a0d06bbaf3084ff265d8ab2383a0c`; lock SHA-256 remains `94774164e5341036ad990d49c82f32b6c5d17082a747f4cf6f4d3743b36893b7`.

No dependency installation, backend action, database/queue operation, commit, push or publication was performed. Rendering and HTTP checks do not validate browser interaction, visual layout at each viewport or comprehension by representative readers; no new computer-control session was used. The documented in-place step interaction is implemented, with route rendering verified rather than a live browser click test.

## Balanced page and prose panel layouts

29 December 2026. The owner identified a full width architecture card with text bounded to 82 characters per line, leaving a large empty area on the right. Retained readable line lengths and replaced the unused area with relevant structured content rather than stretching paragraphs across the screen.

* Added a shared two column header to all 14 reference page templates, including the shared template for the six service detail pages. Each header pairs its introduction with a topic specific context card and a related reference. Home retains its existing workspace preview.
* Rebuilt the architecture explanation with the answer and investigation paths alongside it. Removed the separate repeated path panel.
* Applied the same prose and context pattern to the service introduction, security definitions, log collection explanation, adoption evidence handoff and self walkthrough situation. The right side contains service owner links, security definitions, synthetic log fields, evidence references or the investigation question as appropriate.
* Existing multi-column business cards, role cards, tables, diagrams, walkthrough controls and service contracts retain their distinct structures. Adjusted odd final scenario and evidence cards to span the row with paired content instead of leaving an unused grid cell.
* New grids stack below 1100px; narrower controls, service links and odd cards have additional rules at 760px. These responsive rules are implemented, not a new visual device acceptance claim.

Final build passed at 1,619 modules. All 27 tests passed across the existing 43 rendered route states, and `git diff --check` passed. CSS is 82.66 kB minified / 15.80 kB gzip; main JavaScript is 569.49 kB / 166.48 kB gzip, with the existing nonfatal chunk warning. The local page, JavaScript and stylesheet return HTTP 200 and include the paired layout styles and architecture path content. No new browser screenshot or interactive viewport validation is claimed. The removed On this page strip remains absent. No dependency, backend or publication change was made.

## Proactive intelligence and AI log troubleshooting coverage

29 December 2026. Rebalanced the product story after the owner identified excessive emphasis on incidents and resolution.

Added dedicated Proactive intelligence (`/intelligence`) and AI log troubleshooting (`/log-intelligence`) pages, linked from navigation, search, Home, the glossary and the documentation continuation. Both use the shared grid, contextual page header, paired content panels and card styling.

Proactive intelligence explains eligible source updates, transactional outbox and relay delivery, bounded Agent analysis, finding state, saved evidence, current reader checks and investigation follow ups. It does not claim arbitrary telemetry anomaly detection, outage prediction or guaranteed early warning.

AI log troubleshooting explains selected-log correlation, deterministic metrics, structured model interpretation, coverage, diagnostic follow ups and labelled fallback behavior. The current Query source was inspected in `log_intelligence.py` and its API routes: correlation is based on matching identifiers in configured structured log files; metrics are computed before model analysis; diagnostic sessions are caller bound. No new backend request, model call or live diagnostic qualification was performed. Added a separately labelled source inspection entry to Validation without assigning it a runtime pass result.

Home explicitly introduces both capabilities and leads its capability list with them. Business Value now covers six areas: proactive intelligence, AI log troubleshooting, cited answers, record analytics, diagnostic decisions and answer validity. Its measures assess finding usefulness, log timeline and metric correctness, follow up usefulness, permitted data results and review effort, rather than primarily incident resolution time. Architecture includes a log diagnosis path alongside background findings, answers and ingestion. Observability remains the operating reference and links to the dedicated AI explanation.

The Self walkthrough offers three selectable paths: `track=proactive`, `track=logs` and `track=answers`, with five steps each. Proactive intelligence is the default. Track and step selection update the shareable URL, relevant scenarios are filtered by capability, and the log path does not display the incident overview scenario. Existing `/demo`, `/overview` and step-only URLs remain usable. Unknown track and invalid step values have defined fallbacks.

Final validation: TypeScript check and production build passed; all 27 tests passed. The rendered route suite covers 61 route states, including both new pages, all 15 track-specific steps, legacy links and invalid selections. Existing graph, source reference, SVG parity and release scans pass. Local HTML, JavaScript and CSS return HTTP 200 and contain the new capability content and styles. `git diff --check` passed. Main JavaScript is 595.53 kB minified / 173.03 kB gzip; CSS is 83.77 kB / 15.92 kB gzip. The existing nonfatal chunk size warning remains.

Package and lock hashes remain unchanged. No backend source, execution boundary, dependency, database, queue, runtime configuration or deployment was changed. Synthetic examples are not live model outputs. Rendering and HTTP verification do not establish interactive browser acceptance or diagnostic quality.
