# tools

Repository tooling that is not part of the runtime.

| Tool | Purpose |
|------|---------|
| [create-dependency-graph/](create-dependency-graph/) | Scans all first-party TypeScript and generates the `docs/architecture/` reports (`DEPENDENCY_GRAPH.md`, `TEST_COVERAGE.md`, `unused-analysis.md`, plus JSON/YAML outputs) |

Regenerate the reports from the project root:

```bash
npx tsx tools/create-dependency-graph/create-dependency-graph.ts --root="$(pwd)" --include-tests
```
