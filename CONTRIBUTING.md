# Contributing to OSINT Hub

The catalogue helps people choose public sources and learn to evaluate their
results. Propose a resource for a specific research question, input type, or
coverage need.

## Update a resource

1. Add or edit its record in `apps/web/data/tools.json`. Include its official
   URL, access conditions, and usage cautions where relevant.
2. Update `apps/web/data/search/capabilities.json` with supported inputs,
   expected outputs, and documented coverage. Use an empty region list when
   coverage is unknown.
3. For a usage guide, add bilingual reasoning, a first step, and limitations in
   `apps/web/data/search/guides.json`. Record a source URL and date when you
   checked official documentation. Use the source and review fields to describe
   the work actually performed.
4. Update the intent, goal, or task files when the resource changes a supported
   research path. Check that every task still has a useful alternative source.

## Validate a change

Use Node.js 22. From the repository root, run:

```bash
npm ci
npm test
npm ci --prefix apps/web
npm run typecheck --prefix apps/web
npm run test:search --prefix apps/web
npm run test:mascot --prefix apps/web
npm run build --prefix apps/web
npm run test:export --prefix apps/web
```

Commit changes to the source data and the regenerated JSON and
`apps/web/public/llms-full.txt` together. Use `npm run search:build --prefix
apps/web` for a generation-only run. Edit the source data to change generated
content.

For interface changes, check the matching English and Traditional Chinese
routes, keyboard operation, and a narrow mobile layout. For a document change,
run `npm run link-check` to check README links against external sources.

## Historical importer

The Python importer, its schemas, and its tests live under
`archive/legacy-import/`. The website and its validation use the curated JSON
and Node.js commands above. [Archive notes](archive/legacy-import/README.md)
