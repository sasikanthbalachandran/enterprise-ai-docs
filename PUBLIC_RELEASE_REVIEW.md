# Public release review

28 December 2026. Reviewed `eai-documents` source, bundled content, public downloads, and the rebuilt `dist` artifact for publication as a public static demo. No actual service source, dependency, runtime configuration, authentication setting, database, queue, or deployment changed. No publishing action was performed.

## Findings and cleanup

The historical end-to-end SVG contained five classes of deployment-specific identifiers: CloudFront distribution hostname, ZITADEL instance hostname, tenant identifier, EFS filesystem identifier, and AWS prefix-list identifier. These are not passwords, but they unnecessarily identify a particular environment. Replaced them with descriptive, non-routable labels in the demo copy, then rebuilt the release. Actual infrastructure and original service material outside this project are unchanged.

Removed the absolute local workspace path from README setup instructions. Added `.gitignore` entries for local dependencies, generated output, TypeScript build metadata, environment files, and logs. Git ignore does not remove previously committed files or protect repository history.

## Scope and checks

- Scanned project-owned source, public assets, local review documents, and built files, excluding third-party `node_modules` and absent Git history.
- Looked for recognized private key, AWS access-key, GitHub-token, JWT-value, database-URI, email, AWS-ARN/account, real-format ticket, hostname, and resource-ID patterns. Generic examples such as DEMO-101 / INC-101 and placeholder authorization headers are illustrative, not live credentials.
- Inspected text content in all seven downloadable architecture SVGs. Public SVGs contain no scripts, event-handler attributes, foreignObject content, or external href dependencies.
- Confirmed no live service `fetch` calls in the demo source; technical endpoint names are explanatory content. No live credentials, OAuth client configuration, customer record bodies, or private operational documents are bundled.
- Internal report filenames remain qualitative provenance labels in the evidence page; their file contents are not part of `dist`.

## Actual results

- `npm run build`: passed TypeScript compilation and Vite production build using existing dependencies.
- `node --test tests/architecture.test.mjs tests/public-release.test.mjs`: 10 passed, zero failed.
- Final artifact: 11 files, 779,427 bytes: index HTML, one JavaScript bundle, one CSS bundle, logo SVG, and seven architecture SVGs.
- No source maps, environment files, local review reports, logs, or Markdown documents in the artifact.
- Final artifact scan: zero matches for the release test's recognized credential, deployment-host/resource-ID, personal-email, and real-format ticket patterns.

## Publication conclusion and limits

No obvious credential, customer-data, or environment-identifier blocker remains in the reviewed artifact. Suitable for the user's intended public demo on the basis of this content review. Authentication remains deferred and the content is intentionally public.

Product architecture, illustrative API/schema names, package versions, historical infrastructure topology and scoped test summaries remain visible by design. Pattern scanning cannot prove the absence of every secret, establish intellectual-property ownership, certify all historical claims, or inspect repository history that was not available. A public source repository also exposes the files committed to it, beyond the Pages artifact. Publish only this demo project, and deploy the contents of `dist`, not the surrounding Enterprise AI workspace.

## Repeat before release

Run `npm run build`, then `node --test tests/architecture.test.mjs tests/public-release.test.mjs`. No package installation is needed when the existing dependencies are already available.
