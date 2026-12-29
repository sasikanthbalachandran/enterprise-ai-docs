# Enterprise AI — Static Documentation & Demo Website (`eai-documents`)

Standalone static documentation, interactive architecture explorer, and guided demo website for Enterprise AI.
Built as an isolated demo without modifying real services, libraries, or runtime configuration.

## Local commands

```powershell
cd eai-documents
# Use the existing dependencies. Preserve package and lock versions.
npm run dev      # http://127.0.0.1:4173/enterprise-ai-docs/
npm run build    # regenerate architecture exports + typecheck + production build
npm run preview  # http://127.0.0.1:4174/enterprise-ai-docs/
```

## GitHub Pages compatibility

- Configured base path: `/enterprise-ai-docs/` in `vite.config.ts`.
- Uses hash routing (`#/architecture`, `#/services/query`, `#/flows?flow=F03`) so direct reloads work on static hosts without server-side rewrites.
- All downloadable architecture SVGs are bundled in `public/architecture/` and referenced via `import.meta.env.BASE_URL`.
- No backend APIs, AWS credentials, secrets, or live telemetry calls.

## Reading paths

Home (`#/`) is the product overview, with dedicated pages for proactive intelligence (`#/intelligence`) and AI log troubleshooting (`#/log-intelligence`), alongside business value and architecture. The former `#/overview` URL remains a Home alias. `#/walkthrough` offers three paths selected with `track=proactive`, `track=logs` or `track=answers`, each with five shareable `step` values. The former `#/demo` URL remains an alias. `#/deployment` includes operational prerequisites and capacity qualification. Technical contracts, diagrams and implementation detail remain in their reference pages. `#/validation` separates source inspection and historical results from runtime acceptance.

The [content improvement record](CONTENT_IMPROVEMENTS.md) describes the editorial changes and actual validation. The [earlier review](CONTENT_READABILITY_REVIEW.md) records the findings that motivated them.

The subsequent [product website review](PRODUCT_WEBSITE_REVIEW.md) records page ownership, removal of duplicated content, qualification of capacity claims and the replacement of presenter scripts with the self walkthrough.

## Scope & disclaimers

- Uses synthetic records (`DEMO-101`), fabricated analytics bars, and explicitly labeled illustrative flow replays.
- Historical test counts and readiness snapshots retain their scoped environment and limitations.
- Not published or pushed to any remote repository.

## Architecture regression checks

Run `npm run build` then `node --test tests/*.test.mjs` with the existing local Node dependencies. The checks validate graph routing, flow direction, queue acknowledgement ordering, source-reference coverage and exact downloadable SVG parity without contacting actual services. See [the service/storage connection audit](CONNECTION_AUDIT.md) for findings and limitations. Update `src/data/architecture.ts` and `src/data/connections.ts` together when backend boundaries change; build regenerates all seven architecture downloads.

## Public release check

After `npm run build`, run `node --test tests/architecture.test.mjs tests/public-release.test.mjs`. The release checks scan built files for recognized credential and deployment-identifier patterns and active SVG content. See `PUBLIC_RELEASE_REVIEW.md` for scope and limitations. Publish this demo project only; deploy `dist` contents rather than the surrounding workspace.
