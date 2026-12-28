# Business value review

28 December 2026. Scope: `eai-documents` only. No actual service, dependency, runtime configuration, database, queue, or deployment changed. Existing static preview reused.

## Finding

The site foregrounded infrastructure and governance without consistently explaining the analyst's operational decision, the work reduced, the value of background findings, or how resolution and validity should be evaluated. Existing software test counts and canaries are not business-outcome measurements.

## Changes

- Homepage introduction and primary actions now lead with investigation outcomes and the guided demo.
- Replaced the generic governance comparison with an interactive four-outcome explorer: operational efficiency, issue identification, resolution support, and answer validity/trust.
- Each outcome connects operational friction to an implemented capability, a synthetic scenario, a human decision, a supporting flow, a proposed measure, and its limits.
- Added `/value` with an Observe → Investigate → Validate → Resolve & learn journey. Operational remediation, recovery verification, and source ticket closure remain explicit human steps.
- Added distinct validity layers: current permission/freshness; supported claims and uncertainty; independently evaluated diagnostic quality and operational outcomes.
- Added a proposed pilot measurement table covering investigation effort, source-change-to-useful-finding time, finding usefulness/missed issues, validated action-plan time, matched-cohort MTTR/reopen rate, citation support, access leakage, adoption, and cost.
- Added navigation, footer and search discovery, including MTTR and resolution terms.
- Updated the five-minute presentation script and demo entry guidance to explain decisions and benefit validation, rather than just technical stages.

## Basis and boundaries

Read the strategic status, dependency inventory, and framework evaluation checkpoint. Existing implementation comparison in `FLOW_REVIEW.md` anchors F03/F04/F05/F06; Agent `investigation_guidance.py` explicitly separates symptom-guided hypotheses and diagnostic recommendations from established root cause.

No operational time savings, MTTR improvement, cost reduction, incident prevention rate, broad diagnostic accuracy, or production readiness was invented. These remain intended outcomes requiring controlled measurement. Eligible corpus-change investigations are not described as live infrastructure monitoring or outage prediction. Completed analysis is distinguished from resolved incident state.

## Actual validation

- `npm run build`: passed TypeScript and Vite build; 1,603 transformed modules using existing dependencies.
- Browser at 1440 × 1000: visual review of resolution-support outcome and journey.
- All four selectors update their details and supporting links: efficiency → F03; identification → F05; resolution → F06; validity → F04.
- Browser at 390 × 844: four outcome selectors, five measure rows, no page-level horizontal overflow. Mobile visual review passed.
- Search for MTTR returns Business Value & Operational Outcomes.
- Homepage issue-identification selection links to F05; homepage has no mobile overflow.
- Guided demo shows the operational-decision introduction.
- Browser console check: zero captured errors.

This validates static content, layout, and sampled interactions. It does not validate a live business pilot or the actual services.
