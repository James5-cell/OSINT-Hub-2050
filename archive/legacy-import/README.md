# Archived import pipeline

Historical upstream scraping, AI enrichment, one-time additions, input snapshots
and Python tests. This workflow is reported nonfunctional and is not supported.
It is not called by the website and the old GitHub sync workflow is no longer
in `.github/workflows`. Files are retained for reference, not automatic execution.

Paths and dependencies describe the historical checkout; archived scripts may
not run here. Current resources live in `apps/web/data`, with validation and
index generation in `scripts/build_search_database.mjs`.

## Reproducing the archived tests

From this directory run `python3 -m pytest`. The archived schema files are under
`schemas/`. The tests use local fixtures.

The preserved `data/raw/source.md.sha256` records `8274b9de…3854`. The checked-in
`data/raw/source.md` hashes to
`cbc12d57676d092382580d6e1cdcda0d7fe040d6b37e5ae78024a6f0c936a7c9`.
Both historical files are retained as recorded.
