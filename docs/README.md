# Docs

Index of the active documentation. The architecture set is generated; the rest
is maintained by hand.

## Active docs

| Document | What it covers |
|----------|----------------|
| [REQUIREMENTS.md](REQUIREMENTS.md) | Origin, philosophy, and architecture decisions |
| [SPEC.md](SPEC.md) | System specification: architecture, config, memory, message flow, scheduling, deployment |
| [SECURITY.md](SECURITY.md) | Trust model, isolation boundaries, mount allowlist, credential handling |
| [DEBUG_CHECKLIST.md](DEBUG_CHECKLIST.md) | Diagnostics runbook: status checks, session branching, timeouts, mounts, auth |
| [SDK_DEEP_DIVE.md](SDK_DEEP_DIVE.md) | Reverse-engineered Claude Agent SDK internals (v0.2.29–0.2.34) |
| [APPLE-CONTAINER-NETWORKING.md](APPLE-CONTAINER-NETWORKING.md) | macOS vmnet setup so Apple Container traffic reaches the internet |

## Architecture set (`architecture/`)

Generated and authored, graph-backed. Regenerate the reports after structural
changes:

```bash
npx tsx tools/create-dependency-graph/create-dependency-graph.ts --root="$(pwd)" --include-tests
```

| Document | What it covers |
|----------|----------------|
| [architecture/OVERVIEW.md](architecture/OVERVIEW.md) | High-level tour: capabilities, layout, data model, env vars |
| [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md) | Component layers, data model, design decisions, security model |
| [architecture/COMPONENTS.md](architecture/COMPONENTS.md) | Per-file responsibilities, exports, collaborators |
| [architecture/API.md](architecture/API.md) | Exported `src/` surface with TypeScript signatures, IPC protocol |
| [architecture/DATAFLOW.md](architecture/DATAFLOW.md) | End-to-end flows with diagrams |
| [architecture/TEST_COVERAGE.md](architecture/TEST_COVERAGE.md) | Per-suite test breakdown |
| [architecture/DEPENDENCY_GRAPH.md](architecture/DEPENDENCY_GRAPH.md) | Import/export graph, module map, circular-dependency analysis |
| [architecture/unused-analysis.md](architecture/unused-analysis.md) | Potentially unused files and exports |

## Archive (`archive/`)

Completed plans and design docs, kept as history. Each file starts with an
archive note giving the completion evidence:

- [archive/nanoclaw-architecture-final.md](archive/nanoclaw-architecture-final.md) — detailed skills-engine design (shipped, PR #307)
- [archive/nanorepo-architecture.md](archive/nanorepo-architecture.md) — condensed skills-engine design (shipped, PR #307)
