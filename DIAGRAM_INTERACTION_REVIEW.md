# Diagram interaction review

28 December 2026. Continued the five uncommitted files left by the interrupted session; preserved that work and completed the remaining SVG marker corrections. No dependencies or application versions changed.

## Reviewed scope and resulting behavior

| Diagram | Shared implementation / result |
| --- | --- |
| Home transformation | All four stages link to their relevant documentation pages; visible interaction hint and keyboard focus styles. |
| Home progressive architecture | Uses ArchitectureCanvas with component selection and details. Layer buttons control revealed components. |
| Architecture progressive and detailed views | Node buttons expose pressed state and respond to click, Enter and Space. Existing connection buttons select adjacent components. |
| Flow system map | Selecting a node opens the component inspector even when the normal drawer is hidden. Inspection is independent of replay-step selection. |
| Expanded architecture maps | Same selection/details behavior, with per-instance SVG marker IDs for inline and expanded views. |
| Flow sequence diagrams | Whole numbered rows are selectable by mouse or keyboard and update the controlled replay step. Full selected-step text is displayed. |
| All six service execution sequences | Local selection works without a parent callback. Changing service resets selection. Full selected-step text is displayed. |
| Seven downloadable architecture SVGs | Explicitly labelled static references. These historical assets remain downloads, with no promise that their shapes are interactive. |

The source inventory contains no additional diagram renderers: the remaining inline SVG in Layout is branding. Sequence arrow references now consistently use their instance-specific marker IDs for both self calls and messages between participants.

## Actual verification

- `npm run build`: passed (TypeScript and Vite production build).
- `node --test tests/*.test.mjs`: 10 passed, 0 failed. Includes architecture lens/reveal/endpoint/trace checks and built-release checks.
- `git diff --check`: passed.
- Source review covered all diagram renderer call sites and diagram interaction hints. This is not a claim of automated mouse/keyboard interaction coverage.
- Browser interaction acceptance remains unverified: the in-app browser and Windows Edge could not reach the local Vite server (connection refused / timed out). The existing Edge tab was restored to its original published architecture page after the attempt.
- The published GitHub Pages page still displays the older implementation. No commit, push or deployment was performed.
