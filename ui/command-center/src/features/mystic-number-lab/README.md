# Mystic Number Lab

Statistics-first research foundation for multiple lottery types and regions.

## Phase 1 status
- Versioned TypeScript domain contracts are defined in `contracts/`.
- Pure runtime validators are defined in `validation/`.
- Dataset identity computes a canonical SHA-256 fingerprint, sorts draw records chronologically and preserves the number order within each draw.
- MN-01..MN-15 metadata is defined in `skills/` and adapts to MysticOS AgentSkill metadata.
- Skill descriptors are documentation-only and deliberately map to `SUSPENDED` until executable implementations exist.
- No production UI, data provider, persistence, scheduler or API is connected.

## Regional lottery foundation
- Regional result contracts cover the North, Central and South regions.
- Definitions are scoped by issuer, issuance/series, version and inclusive effective dates; each carries source-record provenance and a content hash.
- Definitions explicitly describe prize tiers, exact digit length, result cardinality, region and station policy.
- Draws preserve published prize values as digit strings; leading zeroes are significant and must not be discarded.
- Multi-station draws require a station identity.
- Regional definition validation checks issuer and issuance identifiers, effective-date validity/range, HTTPS source links, source-record evidence, schema, region, station policy, prize-tier uniqueness, digit lengths and result cardinalities.
- Regional draw validation checks exact lottery, issuer, issuance, region and definition-version identity; it also enforces the definition's effective date range, prize-tier cardinality, unique result identifiers and ordinals, source provenance and import timestamps.
- `registry/RegionalLotteryDefinitionRegistry.ts` validates registry entries, rejects overlapping effective periods for the same issuer/issuance/region identity, and resolves exactly one definition for a requested draw date.
- Two-digit projections are derived from original prize values without mutating source draws.
- This foundation does not yet encode the official production schedules or prize-tier catalogues. Those must be researched and reviewed against authoritative sources before ingestion is enabled.

## Validation
A lottery definition is explicit and versioned by lottery type, issuer, issuance/series and region. Registry resolution uses the draw's local date and rejects missing, invalid or overlapping definitions. Existing generic draw validation requires an exact definition match, zoned ISO timestamps, exact draw cardinality, safe integer values, in-range numbers, duplicate-policy compliance and source provenance. Regional draw validation uses digit strings to preserve the exact published result. Validation returns structured issue codes and does not mutate source records.

Research requests must resolve to exactly one definition, identify a dataset version, include methods and use a date range that does not extend beyond `analysisAsOf`.

## Statistical integrity
Frequency is descriptive, not predictive evidence. Reports must state assumptions, sample sizes, baselines, uncertainty and limitations. Use chronological validation, prevent leakage and correct multiple comparisons. `no_edge_detected` and `inconclusive` remain valid outcomes.

## Backend boundary
The feature is currently transport-neutral TypeScript. Backend selection remains deferred until representative workloads are benchmarked and deployment/security requirements are reviewed. Do not add a production route or Python service as part of this foundation.
