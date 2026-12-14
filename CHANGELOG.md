# Changelog

## [1.7.0] - 2026-12-14

### Added
- **Destructive migration safety** (`@an5/orm` 1.6.0) — `db:migrate apply` and `db:migrate rollback` detect executable `DROP`, `TRUNCATE`, `ALTER COLUMN`, and `MODIFY COLUMN` SQL, list the affected statements, prompt for confirmation in interactive terminals (`--yes`/`-y` to skip), and write bounded pre-mutation JSON row backups for SQL Server, PostgreSQL, and MySQL under `.an5/snapshots/pre-migrate-*.json`. This release also carries SQL Server `db:pull`/`db:migrate` parity fixes, SQLite snapshot/restore commands, and the repaired `init`/`dev` sandbox flow.
- **Schema analysis parity** (`@an5/agent` 0.3.3) — `analyzeSchema` and `schema` now use the shared `@an5/orm` `SchemaParser`, handle composite/multiple `@@index` and `@@unique` directives, detect `@relation(fields: [...])` foreign keys, exclude `view` blocks, preserve relation descriptions, and resolve the default schema directory for agent-generated clients.
- **Generated client runtime coverage** (`an5-client` 0.2.1) — added in-memory SQLite runtime suites for the generated Java, Kotlin, and Swift clients and regenerated Java `ModelClient`/`ViewClient` convenience overloads.
- **VS Code database command parity** (`an5-orm-vscode` 1.3.11) — added `db:push --dry-run`, the full `db:migrate` lifecycle, `db:seed`, and SQLite snapshot/restore commands and MCP tools to the extension UI.
- Updated the documentation for migration safety, SQL Server parity, agent schema tooling, and the new VS Code commands.

## [1.6.0] - 2026-11-28

### Added
- **PostgreSQL migrations** (`@an5/orm` 1.5.0) — `db:migrate` now introspects PostgreSQL tables, columns, views and indexes, generates PostgreSQL-specific DDL and rollback SQL, records migration checksums, and serializes concurrent migrations with transaction-scoped advisory locks.

### Fixed
- Make the dependency security test Windows-safe by resolving installed package paths with `fileURLToPath` and invoking npm audit through the active Node/npm CLI.

## [1.5.0] - 2026-11-28

### Added
- **Query parity across every generated client and adapter** (`@an5/orm` 1.4.0, `@an5/adapters` 0.3.0, `an5-client` 0.2.0): typed relation filters (`some`/`none`/`every`, `is`/`isNot`), case-insensitive `mode`, `groupBy` HAVING filters, per-field and filtered `_count`, eager `include` pagination, and Rust aggregate/upsert/batch parity.
- **Agent code generation for Java, Kotlin and Swift** (`@an5/agent` 0.3.1).
- **Scoped release notes and versioned changelogs in the CLI** (`an5-cli` 0.2.1), including `--since`, source-aware commit messages, and independent release notes.

### Changed
- Strict filter validation now rejects unknown fields, operators, relation keys and invalid `mode` values in every runtime. Python accepts snake_case keys and filter dataclasses, Go adds `BoolFilter.Not`, and Swift compares `NSNull`.
- Java and Kotlin generated filter builders expose `.insensitive()`, Swift exposes `StringFilter.insensitive()`, and the Kotlin and Swift clients expose `relationCounts()`.

### Fixed
- Nested `not` filters inherit the outer case-insensitive mode; `include` pagination and `select` composition no longer drop or duplicate rows; Rust `upsert` returns the updated row.
- The Gradle build check rebuilds when cached outputs are stale.

## [1.4.2] - 2026-10-21

### Fixed
- **SQLite vector search fixes across TypeScript, Python, .NET and Go** (`@an5/adapters` `0.2.14`, `@an5/orm` `1.3.2`, `an5-client` `0.1.7`):
  - TypeScript `vectorSearch` honors per-query `args.vectorStrategy`, preserves `vectorStrategy` on browser SQLite adapters, and forwards `sqliteVectorSupport()` and `vectorStrategy` into `An5AdapterTx` transactions.
  - TypeScript and Python `hasBinaryRows` / `has_binary_rows` quote table and column identifiers and re-check for newly inserted `BLOB` rows on legacy `TEXT` columns instead of caching `false` indefinitely.
  - .NET `AdapterTableClient<T>.VectorSearch(VectorSearchArgs)` parses and applies `args.Where`.
  - The generated .NET `TableClient<T>.VectorSearch` decodes `float[]`, `double[]`, `byte[]` and JSON vectors in its in-memory fallback and computes Euclidean and negative dot-product distances accurately.
  - The generated Go `TableClient[T].VectorSearch` skips the SQL Server `VECTOR_DISTANCE` query when running on SQLite.
- Pin `follow-redirects` to `^1.16.1`, `markdown-it` to `^14.3.3` and `vite` to `^8.2.4` in root `overrides` so `npm run test:security` passes with zero unmitigated advisories.
- Upgrade `org.sonatype.central:central-publishing-maven-plugin` from `0.8.0` to `0.12.0` in `an5Adapters/java/pom.xml` so Maven 3.10+ strips local repository metadata files before bundling for Maven Central.

## [1.4.1] - 2026-10-11

### Added
- Java, Kotlin and Swift coverage in the `crud`, `getting-started`, `configuration`, `queries`, `relations` and `transactions` guides in the docs repository. Those guides previously fell through to the TypeScript branch for those languages, so a Java, Kotlin or Swift reader was shown the wrong runtime: `getting-started` even led with "TypeScript 5.0+". Each language branch is now written against the generated client, and a guard renders all six guides in all eight languages and fails when a page shows a runtime the reader did not choose.
- The Java, Kotlin and Swift adapters and generated clients to the docs' adapters and generated-clients tables, naming the Maven Central artifacts and the gates that build and run them.

### Fixed
- `test:security` no longer fails on an unmitigated advisory. `handlebars` 4.7.9, reached through `@an5/agent` → `genkit` → `@genkit-ai/ai`, carried three JavaScript-injection advisories (GHSA-xw65-4hp5-5hc7, GHSA-8r5x-fm3f-whwj, GHSA-p8wg-vrv2-v86f) and none of them is covered by the tree's two tested postinstall backports. An override pins it to 4.7.10, which clears the critical finding; every other reported entry resolves to `braces` or `sprintf-js`, which the existing depth and precision guards already mitigate and the test already verifies. The lockfile also picked up the workspace versions that had drifted from it.
- The generated Java client's `An5DbContext` javadoc example, and the generated Python client's `An5Client` and `an5_orm_types` docstrings, documented calls that could not work: `findUnique(Filters.eq("name", "Ada"))` does not compile because `Filters.eq` takes the filter value alone, `order_by` on `created_at` reached a column that does not exist because the SQL builder quotes a query key verbatim and the schema column is `createdAt`, and `UserWhereInput(...)` was offered as a query argument although the Python adapter has no dataclass support. Regenerated in the client and example repositories from the corrected generator.
- The docs no longer present the TypeScript API as though every runtime had it. Relation filters (`some`/`none`/`every`/`is`/`isNot`), the interactive `$begin()`/`$commit()`/`$rollback()` transaction API and the `*Unsafe` raw variants are TypeScript-only; the relations, transactions and raw-SQL rows now name each runtime's own entry points, and the Python relation-filter example, which used a `some` key the Python parser drops silently, now filters from the related side. Several Python samples also ordered or filtered on snake_case keys, which the SQL builder quotes verbatim.
- The published-packages table in the docs matches the registries, the stale "PyPI upload" gap is gone, and the Swift install snippets use a path dependency: the generated Swift client's `.package(url: ..., from: "0.2.11")` cannot resolve, because the runtime's `Package.swift` is in `swift/` inside its repository rather than at the root and no matching tag exists.

## [1.4.0] - 2026-10-08

### Added
- rank SQLite vectors in the database, in every runtime (272a644)
- Add an optional shared SQLite vector extension written in C, covering cosine,
  Euclidean and negative dot product without host-language callbacks. It reads
  float32 BLOBs directly, uses SSE2 on x86-64 and caches query operands per
  statement. Add native build, correctness/sanitizer and benchmark commands;
  preserve loaded native functions in the TypeScript, Python, .NET and Swift
  connection setup.
- **Vector search on SQLite** — a `VECTOR(n)` column is stored as a BLOB of little-endian
  float32 and ranked inside the database, instead of loading the table into the client. Every
  runtime tries the same four strategies in order: the sqlite-vec extension, its own
  `an5_vec_cosine` / `an5_vec_l2` / `an5_vec_ip` functions, `json_each` in plain SQL, and
  finally the in-memory fallback. Only the matching rows are transferred, and a row whose
  stored vector cannot be scored is left out rather than returned with a null distance.
  `sqliteVec` (a sqlite-vec path) and `vectorStrategy` (`sqlite-vec`, `udf`, `sql`, `memory`)
  configure it; nothing is required, since a plain SQLite connection still ranks in-database.
- Adapters accept a `number[]` for a `VECTOR(n)` column and encode it to the float32 BLOB on
  write, and decode both that and the older JSON text form on read. A column written before
  this change keeps working, so no migration is needed.
- The generated Rust client gains `vector_search` and `<Model>VectorSearchArgs`, matching the
  other seven clients. Python already exposed it through `AdapterTableClient`.

### Changed
- Update `.github/workflows/ci.yml`.
- Update `an5Adapters`.
- Update `an5Client`.
- Update `an5Docs`.
- Update `an5example`.
- Update `an5Orm`.
- Create SECURITY.md for security policy (7ebb4b3)
- record that the Java and Kotlin adapters are live on Maven Central (08b2e6f)
- deliver the native vector extension and Swift compile fixes (ec6fa21)
- point an5Adapters at the sql.js test guard (3a1de53)
- The Maven coordinates are `io.github.an5orm:an5-adapters-java` and `io.github.an5orm:an5-adapters-kotlin`. The first `publish-maven` run under `org.an5orm` was rejected with `Namespace 'org.an5orm' is not allowed`: that namespace needs the `an5orm.org` domain, while `io.github.an5orm` is granted from the GitHub identity that owns the repository. Both artifacts are live on Maven Central as `0.2.11`.

### Fixed
- publish the adapters under io.github.an5orm (26256ef)
- resolve the Central server credentials from the environment (00fa0ae)
- point the an5Docs submodule at the link-check fix (694848d)
- Gradle's built-in `maven-publish` only PUTs files into the OSSRH staging service. Sonatype
  documents that as a "Maven-API-like" plugin, which means the staged files are never moved to
  the Central Publisher Portal unless the CI asks for it, so the upload reported success while
  `an5-adapters-kotlin` stayed off Maven Central. The workflow now POSTs
  `/manual/upload/defaultRepository/<namespace>?publishing_type=automatic` from the same IP that
  did the upload.
- The Kotlin publish step never received `MAVEN_CENTRAL_USERNAME` or
  `MAVEN_CENTRAL_TOKEN`. Gradle reads them from the environment, not the `~/.m2/settings.xml`
  only Maven uses, so `publish` stopped at configuration time with `credentials.username
  doesn't have a configured value` — and no `an5-adapters-kotlin` version after 0.2.11 reached
  Central.
- The Maven job reported success while `an5-adapters-kotlin` was not on Central. Gradle
  publishes through the legacy OSSRH endpoint, which reports success once the upload is
  accepted; being released is a separate step the job did not check. The job now confirms both
  artifacts are on Central and fails if either is missing, and treats a version Central already
  lists as published.
- The Maven Central step ran `mvn deploy`, but the release profile binds
  `central-publishing-maven-plugin:publish` to `verify`, so the upload had already happened by
  the time `maven-deploy-plugin:default-deploy` ran and failed on a missing
  `<distributionManagement>`. The artifact was published while the job reported failure, and
  the Kotlin step never ran. The step now asks for `verify` and treats a version Central
  already lists as published, the same guard the npm step uses.
- The live integration job now runs SQL Server 2025, whose `VECTOR` type the vector work needs.
  A 2022 instance rejects `VECTOR(3)` outright (`Cannot find data type VECTOR`), and the ORM
  already emitted that type for SQL Server, so the live schema and the generated client are
  now tested against a server that accepts them.
- An update whose value is a float32 vector no longer reads as a Prisma-style `{ set: … }`
  operator. `TypedArray.prototype.set` is the copy method, so a `Buffer` or `Uint8Array`
  bound to an `UPDATE` was turned into an unbound parameter and SQLite rejected the query.
- The Swift adapter's vector search did not compile. Its registered SQLite callback called an
  instance method, which Swift rejects because a C function pointer cannot capture `Self`, and
  `update`/`updateMany` skipped vector encoding. The Swift gate now runs on Linux CI instead
  of skipping, so this cannot regress unnoticed again.
- `publish-maven` writes the `central` server entry with `${env.…}` instead of letting `setup-java` copy the variable name into `settings.xml`. The publishing plugin sends that username as a `userId` query parameter, so the Portal read the deployment as belonging to an unknown organization and refused it with `Bundle has content that does NOT have a .pom file`.

## [1.3.0] - 2026-10-06

### Added
- Ship the Java (JDBC), Kotlin and Swift adapter runtimes and the generated clients for all three, each with a compile gate and a SQLite smoke, plus runnable examples in an5example (Maven, kotlinc, SwiftPM).
- Publish the Java and Kotlin adapters to Maven Central from a workspace tag: `io.github.an5orm:an5-adapters-java` and `io.github.an5orm:an5-adapters-kotlin` with sources, javadoc and detached GPG signatures. The job builds both manifests before uploading anything and fails when the tag does not match the workspace version.
- Build the Kotlin manifest with Gradle in CI (`test:gradle`) — the resolution path a Gradle consumer takes, which the kotlinc gate does not exercise.

### Fixed
- The Kotlin example and adapter gates find `kotlin-stdlib.jar` through the compiler's real path, so a symlinked or runner-installed compiler runs the smoke instead of failing on a missing class.
- CI resolves Gradle through `GRADLE_HOME`, so the pinned distribution is used even when the runner's own Gradle comes first on PATH.

## [1.2.0] - 2026-10-04

### Added
- Add Java, Kotlin and Swift client generation and runtimes, alongside the existing TypeScript, Python, .NET, Go and Rust clients.
- Add the repository-local an5-release skill for reviewed changelogs, documentation checks, selected-file delivery and release verification.
- Publish npm adapters, ORM, client, agent and CLI, plus Python adapters, ORM and client, through the workspace tag workflow, and create a version manifest in the GitHub Release.
### Changed
- Use --preview/preview throughout workspace scripts and migration examples; remove the old preview flag/name.
- Build and publish the exact submodule commits pinned by the release tag. The extension uses its own tested VSIX/Open VSX workflow; Marketplace upload remains manual.
- Include shared brand assets and updated site/documentation pointers.

## [1.0.1] - 2026-08-19

- chore: update misc

## [1.1.0] - 2026-07-05

### Added
- **Per-repo UI dashboard** — each repo shows its own specific actions (Generate, DB Push, Build, Test, etc.)
- **Openencode integration** — 🤖 button on tasks to open in opencode for AI-assisted fixing
- **"Fix All" button** — batch-open all pending tasks in opencode
- **Toast notification system** — replaces all `alert()` calls with auto-dismiss toasts
- **Collapsible operation steps** — click header to collapse/expand any section
- **Step badges** — shows task count on Tasks section
- **`/api/repo/build`** — run `npm run build` per repo
- **`/api/repo/test`** — run `npm test` per repo
- **`/api/repo/run`** — run any script per repo (with sanitization)
- **`/api/task/open`** — open a task in opencode from UI
- **`an5-cli task open --id <taskId>`** — CLI command to open task in opencode
- **Task filter dropdown** — filter by All / Todo / In Progress / Done
- **Cancel button in SettingsModal** — close without saving
- **"API key configured" indicator** — green dot when key is set
- **Auto-kill port 5070** — server auto-kills old process before starting
- **Git diff viewer** — inline diff with color-coded additions/deletions, per-file selection
- **Pull button** — per-repo git pull in one click
- **LLM Code Review** — AI-powered review with generate button and result display
- **Commit & Release** — write commit message, AI generate option, publish with optional remote push
- **`/api/diff`** — get git diff per repo or per file
- **`/api/pull`** — git pull per repo
- **`/api/review`** — run LLM code review per repo
- **`/api/commit-msg`** — AI-generated commit messages
- **`/api/release`** — git commit + optional push per repo
- **Mobile responsive UI** — sidebar becomes slide-out drawer, single-column layout, larger touch targets
- **Vercel deployment** — `vercel.json` for deploying UI to Vercel, `VITE_API_URL` env var for remote API
- **Tunnel support** — `npm run ui:tunnel` exposes dashboard via localtunnel for mobile/remote access
- **OpencodePanel component** — dedicated opencode section in dashboard with quick actions, custom prompt, session management
- **`/api/opencode/start`** — start opencode web for any workspace with optional prompt
- **`/api/opencode/stop`** — stop opencode sessions by PID from the dashboard
- **Consolidated opencode** — all opencode access centralized in UI dashboard; removed CLI `open`/`opencode` commands, `task open` action, `/api/task/open` endpoint

### Changed
- **an5Agent: 17 tools** (was 13) — added 4 task tools from an5Tasks (Genkit bridge)
- **an5Agent: fixed adapter path** — `database-tools.ts` was using wrong path depth
- **RepoDashboard replaces generic 7-step workflow** — each repo shows specific actions
- **App.tsx cleanup** — removed unused handlers, formatMarkdown, reduced from 755 to ~310 lines
- **OperationStep component** — now supports `defaultOpen`, `badge`, collapsible toggle
- **ToastContainer** — fixed position, top-right, auto-dismiss after 3s
- **tasks.json** — cleaned 49 → 7 duplicate tasks

### Fixed
- **Tab-index race condition** — `handleSelectRepo` uses functional updater
- **Task filter dropdown** — was non-functional, now filters by status
- **Settings modal** — added Cancel button, shows "✓ configured" for API key
- **Empty catch blocks** — now show toast notifications on error

## [1.0.0] - 2026-07-04

### Added
- Initial workspace setup with 8 submodules
- `an5Orm` — Core ORM runtime with proxy-based client, CRUD, vector search
- `an5Client` — Generated client artifacts (TypeScript, Python, .NET)
- `an5Adapters` — Standalone language adapters (TS, Python, C#)
- `an5Agent` — AI agent library with 13 tools and RAG pipeline
- `an5Cli` — CLI for release automation, changelog, and LLM-powered commits
- `an5OrmVScode` — VS Code extension for `.mssql` schema files
- `an5Schema` — SQL Server native schema definitions
- `an5Tasks` — Genkit-powered task manager for code review analysis
- Documentation, build automation, CI/CD workflows
