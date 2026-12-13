# OSINT Hub

Start with a name, company, website or another clue. OSINT Hub helps you
choose a public source and shows you what to search and how to read the
results. Open the recommended source to look up its records.

## Product experience

- **Find resources**: company, person, username, website, image, email, IP,
  location, document, blockchain, phone, news, video and academic keywords, in English and Chinese.
- **Learn the basics**: digital footprints, search terms, source selection
  and original records, with examples you can use when you need them.
- **Resource directory**: browse tools by region, free or open-source access,
  and suitability for beginners.
- **Optional practice**: evidence exercises, guided tasks, research notes
  and detailed workflows.

## Local development

Use Node.js 22.

```bash
cd apps/web
npm ci
npm run dev
```

Open `http://localhost:3000`. The search database is generated automatically
before development and production builds.

```bash
npm run typecheck
npm run test:search
npm run build
npm run test:export
npm start
```

The production build exports a static website to `apps/web/out/`. `npm start`
serves that directory locally on port 3000.

## Static search architecture

Meilisearch inspired the separation of documents, searchable fields,
keyword aliases, filtering and ranking. No Meilisearch service, server,
API key or remote search request is required.

```text
Resource records + input capabilities + keyword intents + goals + usage guides
                         |
                Build-time generation
                         |
          Resource database + search index JSON
                         |
           Local browser matching and ranking
                         |
           Resource suggestions + first steps
```

Search supports Chinese aliases, English word boundaries, exact tool names,
basic tool-name typo tolerance, input-type detection, research goals,
coverage regions, free access and beginner-friendly website filters.

Names alone do not establish a research type. Users can choose the subject
explicitly. Region filters use annotated resource coverage; global coverage
is not a guarantee that a specific entity is indexed.

## Maintaining the database

The supported workflow is to curate the local source files, then run
`npm run search:build` in `apps/web`. No upstream scraping or AI enrichment
is required to run, build or maintain the website:

| Source | Purpose |
| --- | --- |
| `apps/web/data/tools.json` | Tool records and existing review metadata |
| `apps/web/data/search/capabilities.json` | Accepted inputs, outputs, roles, goals and coverage (editorial mappings) |
| `apps/web/data/search/intents.json` | Subject aliases, hints and lessons |
| `apps/web/data/search/goals.json` | Research goals and keyword aliases |
| `apps/web/data/search/guides.json` | Recommendations, steps and coverage |
| `apps/web/data/search/tasks.json` | Practical questions, source paths and teaching examples |

Generated files live in `apps/web/data/generated/`. Do not edit them directly.
The generator validates IDs, references, URLs and bilingual guide content.
It excludes dead, inactive and rejected resources. Subject searches cover
all matching target types, including resources without usage guides. Reviewed
or documented guides improve ranking; they do not limit the result set.
The directory also labels records awaiting review.

The browser engine and generator share normalization rules. Search tests
cover aliases, ranking, goal and region filters, unknown input, coverage
of supported intents, and resource eligibility. Read the
[contribution guide](CONTRIBUTING.md) for the validation checklist.

See [the optimization notes](docs/product-optimization.md) for the decisions
and current coverage limits.

## Stack and deployment

Next.js App Router with static export, React and Tailwind CSS. Deploy the
`apps/web` project to Vercel, or serve its `out/` directory on a static host.
Set `NEXT_PUBLIC_SITE_URL` to the site's canonical origin when building.

Each page exports as a directory containing `index.html`. Configure the static
host to serve directory indexes, redirect non-suffixed page URLs to the same
URL with a trailing slash, and use `404.html` for misses. A bare local preview
can also be served from `apps/web` with:

```bash
python3 -m http.server --bind 127.0.0.1 --directory out 3000
```

Set `NEXT_PUBLIC_ANALYTICS_ENABLED=false` for builds that should skip GA4 and
Umami. Analytics records page paths. Custom queries stay in the browser tab;
older search links containing custom text are converted to a tab-local query
before analytics starts.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Keyword-first starting point |
| `/search/?q=company` | Resource recommendations and guidance |
| `/learn/` | Beginner education |
| `/directory/` | Full available resource directory |
| `/workflows/` | Further reading: detailed playbooks |
| `/workflows/[id]/` | Individual playbook |
| `/tasks/` | Practice with guided research tasks |
| `/about/` | Project purpose, attribution and responsible use |

English pages use the paths above. Their shareable Traditional Chinese
versions use the `/zh-tw/` prefix, including `/zh-tw/workflows/`. Search accepts
Simplified and Traditional Chinese aliases.

## Sources and responsible use

The tool collection builds on
[Awesome OSINT For Everything](https://github.com/Astrosp/Awesome-OSINT-For-Everything).
Source and review metadata remain available in resource details.

Use lawfully accessible public information, respect privacy and source terms,
and compare independent sources before drawing conclusions. Resources marked
with usage cautions retain their existing guidance.

Historical import scripts, snapshots and Python tests are archived under
`archive/legacy-import/`. The old GitHub sync workflow has been removed from
the active workflows directory. Maintain `apps/web/data` directly; local
validation and index generation are the supported workflow.

## Learning and research notes

The learning page introduces six research stages and four evidence exercises
linked to the guided tasks and bilingual workflows. The query builder generates
Google-specific phrase, domain and PDF queries. A query is sent to Google when
the user opens the external search link.

The research note saves its fields in browser storage and exports Markdown.
Edits to distinct fields are retained across tabs. A conflicting edit can be
recovered from the alternate version shown beside its field.
It records the question, source URLs, access time, observations, limits,
conclusion and next step. It has no server storage or cross-device sync.

Search distinguishes direct inputs, tools needing another clue, analysis and
research preparation. Unknown region coverage remains visible with a label.
Capability metadata describes editorial input/output mappings; it does not
represent a live availability audit. Official documentation references and
check dates are stored separately in usage guides.

## Practical task paths

`/tasks` connects ten questions to sources, fictional materials and six
research stages. The first investigation compares a dated photo publication
with a repost. The follow-up investigates a correction to a public notice.
Each task saves its evidence entries and conclusion separately in browser
storage. Reviewing a draft includes selecting the evidence that supports it.
The Markdown report includes the learner's conclusion, citations and source
links. A step checkmark records the learner's progress.

Task references live in `apps/web/data/search/tasks.json`. Each resource must
exist in the generated eligible catalogue.

## Local validation and maintenance report

`npm run search:build` also validates task source references, translations,
exercise answers, supported inputs and documentation dates before writing
generated files. Every eligible resource must have capability metadata.
It writes `apps/web/data/generated/maintenance-report.json` with resources
missing usage guides, unknown region coverage and pending reviews. This is
a local maintenance queue, not a live link or availability check.

Exact resource names take priority even when a subject is selected. Optional
filters can restrict results to directly supported inputs or annotated region
coverage; unknown coverage remains visible by default. Fact-checking sources
use editorial region focus, not a restriction on where users can access them.
