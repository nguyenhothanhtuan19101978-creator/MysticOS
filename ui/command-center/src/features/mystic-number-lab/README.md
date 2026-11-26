# Mystic Number Lab

Statistics-first research foundation for multiple lottery types and regions.

## Phase 1 status
- Versioned TypeScript domain contracts are defined in `contracts/`.
- Pure runtime validators are defined in `validation/`.
- Dataset identity computes a canonical SHA-256 fingerprint, sorts draw records chronologically and preserves the number order within each draw.
- MN-01..MN-15 metadata is defined in `skills/` and adapts to MysticOS AgentSkill metadata.
- Skill descriptors are documentation-only and deliberately map to `SUSPENDED` until executable implementations exist.
- No UI, data provider, persistence, scheduler or production API is connected.

## Validation
A lottery definition is explicit and versioned by lottery type and region. Draw validation requires an exact definition match, zoned ISO timestamps, exact draw cardinality, safe integer values, in-range numbers, duplicate-policy compliance and source provenance. Validation returns structured issue codes and does not mutate source records.

Research requests must resolve to exactly one definition, identify a dataset version, include methods and use a date range that does not extend beyond `analysisAsOf`.

## Statistical integrity
Frequency is descriptive, not predictive evidence. Reports must state assumptions, sample sizes, baselines, uncertainty and limitations. Use chronological validation, prevent leakage and correct multiple comparisons. `no_edge_detected` and `inconclusive` remain valid outcomes.

## Backend boundary
The feature is currently transport-neutral TypeScript. Backend selection remains deferred until representative workloads are benchmarked and deployment/security requirements are reviewed. Do not add a production route or Python service as part of this foundation.
