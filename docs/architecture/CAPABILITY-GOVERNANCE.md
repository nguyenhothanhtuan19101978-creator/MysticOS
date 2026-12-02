# MysticOS Capability Governance (MCG)

**Document type:** Architecture baseline proposal  
**Status:** Proposed — requires repository inventory and implementation review  
**Version:** 0.1.0  
**Scope:** Skills, agents, tools, plugins, and other executable or callable capabilities  
**Normative language:** “MUST”, “MUST NOT”, “SHOULD”, and “MAY” express requirements for future implementations.

## 1. Purpose

MysticOS needs a consistent way to discover, evaluate, install, authorize, execute, observe, update, suspend, and retire capabilities contributed by first-party code or external open-source projects.

This document establishes a governance target. It does **not** assert that the components described here already exist, and it does not authorize implementation to bypass existing security controls. Before code is designed, the repository and existing contracts MUST be inventoried to avoid duplicating or conflicting with the current Plugin SDK, Runtime Specification, architecture documents, and implemented runtime behavior.

## 2. Core decision

MysticOS SHOULD separate capability governance into three logical planes:

1. **Control plane:** registry, provenance, compatibility, lifecycle, policy decisions, dependency resolution, and orchestration.
2. **Execution plane:** isolated runtimes that execute skills, agents, plugins, and tools under granted permissions.
3. **Trust and evidence plane:** independently checkable execution records, verification outcomes, and audit history.

These are logical boundaries, not a requirement to deploy three separate services. An initial implementation MAY keep them in one application if the interfaces and responsibilities remain explicit. External capabilities MUST NOT become trusted merely because they are open source, installed successfully, or report success themselves.

## 3. Capability taxonomy

- **Skill:** reusable instructions, workflow definition, or domain procedure. A skill is not automatically executable code.
- **Agent:** an execution identity or worker that plans or performs tasks and may invoke approved skills and tools.
- **Tool:** a narrowly scoped operation exposed through a defined interface.
- **Plugin/adapter:** a packaged integration that connects a capability to MysticOS.
- **Runtime:** the controlled environment that enforces execution, resource, and permission boundaries.

A capability MAY reference other capabilities. Those relationships MUST be explicit and versioned; agents MUST NOT gain additional authority merely by delegating a task to another agent.

## 4. Registry and immutable identity

Each managed capability MUST have a stable, unique ID and a versioned manifest. An installed release MUST be pinned to an immutable source revision and/or artifact digest; a human-readable version alone is insufficient to identify the exact code that ran.

The registry SHOULD record at least:

- stable ID, kind, version, publisher/maintainer, and lifecycle state;
- canonical repository/source URL, immutable revision, artifact digest, and verified license;
- declared entry point, interface/contract version, dependencies, and compatibility range;
- declared capabilities, requested permissions, data classes accessed, network needs, and resource limits;
- validation status, approver or approval policy, risk classification, and review timestamps;
- test results, known advisories, and references to evidence supporting approval.

The registry is authoritative for approved metadata and lifecycle decisions. A manifest supplied by an external project is untrusted input until validated. Registry data MUST be schema-validated and changes MUST be auditable.

## 5. Proposed manifest shape

The following is illustrative, not a finalized JSON Schema or implemented API:

```yaml
apiVersion: mysticos.io/v1
kind: Agent
metadata:
  id: mysticos.agent.example
  version: 1.0.0
  source:
    repository: https://example.invalid/owner/project
    revision: <immutable-commit-sha>
  artifactDigest: <verified-digest>
  license: <verified-license>
spec:
  contractVersion: 1
  dependencies: []
  capabilities:
    - source.read
  permissions:
    filesystem: workspace-read
    network: denied
    shell: approved-commands-only
  execution:
    isolation: sandbox
    timeoutSeconds: 300
  verification:
    requiredChecks: []
```

The example uses placeholders and is not installable. A future schema MUST define validation rules, canonicalization, allowed permission values, compatibility behavior, and versioning policy.

## 6. Lifecycle state machine

The governance lifecycle SHOULD distinguish:

`DISCOVERED → QUARANTINED → VALIDATING → APPROVED → ENABLED`

Possible terminal or recovery states include `REJECTED`, `SUSPENDED`, and `RETIRED`.

Requirements:

- Newly discovered external capabilities MUST begin quarantined and MUST NOT receive trusted production permissions by default.
- State transitions MUST be authorized, validated, and auditable.
- Approval MUST be scoped to a specific immutable release, contract, permission profile, and deployment context.
- A new revision or materially changed dependency MUST trigger re-evaluation before enablement.
- Approval status and runtime health MUST be separate: an approved capability may be unhealthy, and a healthy process may still be unapproved.
- Suspension MUST block new invocations, revoke or expire grants, and handle in-flight work according to an explicit cancellation policy.
- Retirement MUST preserve required audit records and dependency history.

## 7. Authorization and execution security

Permissions MUST be explicit, minimal, scoped, and enforced by the runtime or a trusted tool gateway—not merely declared in a manifest or prompt.

The implementation SHOULD support:

- default-deny access to filesystem, network, shell, secrets, and external services;
- isolated execution with time, memory, concurrency, and output-size limits;
- short-lived, task-scoped grants and revocation;
- human approval for high-impact operations such as remote writes, publication, destructive changes, and deployment;
- trusted mediation of tool calls, including calls made through nested or delegated agents;
- secret redaction, input/output validation, and protection against prompt injection and untrusted skill instructions;
- dependency and license review, artifact integrity verification, and vulnerability reassessment;
- safe failure, cancellation, rollback where possible, and incident suspension.

A capability MUST NOT grant permissions to itself, alter the governing policy, or bypass the control plane through a second agent or alternate tool path.

## 8. Orchestration policy

The orchestrator SHOULD select capabilities based on task fit, contract compatibility, approval state, effective permissions, independently measured quality, latency, cost, and risk.

Mandatory safety and compatibility requirements are hard gates; a high score MUST NOT compensate for a failed gate. The orchestrator SHOULD enforce bounded delegation depth, invocation count, runtime, concurrency, and budget. Cycles in dependencies or delegation MUST be detected and rejected or safely bounded.

The orchestrator MUST distinguish a capability's self-reported result from externally verified outcomes. For consequential tasks, completion MUST depend on the task's defined verification contract rather than the agent's narrative alone.

## 9. Execution records and evidence

Each invocation SHOULD create an execution record with:

- task/run ID and parent/child invocation relationships;
- capability ID, immutable revision/digest, runtime and contract versions;
- policy version and effective permissions;
- tools and consequential actions used;
- start/end time, status, error classification, and resource usage;
- input/output references and verification results, subject to data-minimization and retention policy;
- required human approvals and links to relevant test/evidence artifacts.

Records MUST NOT expose credentials or secrets. Sensitive inputs SHOULD be redacted or referenced through access-controlled storage. Logs and agent-produced claims are not, by themselves, proof that an action or outcome is correct.

Where MysticOS uses Reality Proof or other trusted attestation mechanisms, the evidence authority, baseline, signatures, target binding, and verification policy MUST remain independent of the capability being evaluated. Capability governance MUST NOT weaken existing fail-closed checks or permit a capability to approve its own evidence.

## 10. Compatibility and change management

- Contracts and manifests MUST be versioned independently from implementation releases.
- Breaking contract changes MUST use an explicit major-version or migration path.
- Dependency resolution MUST be deterministic for a given lock/configuration.
- Updates MUST be staged, validated, and reversible where technically possible.
- Rollback MUST restore a previously approved immutable release and its compatible configuration; it MUST NOT silently reuse credentials or grants that should have been revoked.
- A capability MUST be disabled or blocked when its required contract, integrity, or policy checks fail.

## 11. Operational governance and metrics

The future management interface SHOULD expose registry search, provenance, dependencies, lifecycle transitions, permissions, health, execution history, evidence, and suspension controls.

Operational metrics SHOULD include approval lead time, validation failures, invocation success rate, verified task success rate, policy denials, incident rate, latency, resource/cost consumption, and outdated or vulnerable dependencies. Metrics MUST be interpreted in context; invocation success alone is not a measure of trustworthy task completion.

## 12. Implementation sequence

Implementation MUST begin with an inventory of the current repository and existing systems.

1. **Inventory:** map existing agent, skill, plugin, tool, runtime, permission, logging, and evidence mechanisms; identify overlap and gaps.
2. **Contracts and registry:** agree on the manifest schema, stable IDs, immutable version pinning, dependency model, and lifecycle transitions.
3. **Enforcement:** prove least-privilege tool mediation, isolation, resource limits, suspension, and revocation using a low-risk capability.
4. **Evidence and orchestration:** add execution records, independent verification, deterministic selection gates, and bounded delegation.
5. **Operations:** add management views, alerting, upgrade/rollback procedures, and incident response.
6. **Expansion:** onboard external capabilities gradually only after the relevant gates pass.

Each phase MUST have tests and explicit acceptance criteria. No implementation phase is considered complete solely because documentation or a dashboard exists.

## 13. Minimum acceptance gates

Before a capability can be enabled in a trusted environment, the system MUST be able to demonstrate that:

- source, immutable revision/artifact digest, and license are recorded and reviewed;
- manifest and dependencies pass schema, compatibility, and policy checks;
- effective permissions are enforced outside the agent's own instructions;
- the capability cannot escape its allowed tool, filesystem, network, and resource boundaries in defined negative tests;
- suspension prevents new work and revokes access according to policy;
- execution records identify exactly which release and policy were used;
- required task outcomes are checked by an appropriate independent verifier;
- failures remain fail-closed and do not silently fall back to broader permissions or unverified success.

The exact test suite and risk tiers must be defined during implementation.

## 14. Relationship to existing documentation

This document is a governance baseline for capability lifecycle and trust. It does not replace the MysticOS Architecture Blueprint, Plugin SDK, Runtime Specification, Engineering Charter, or existing implementation-specific contracts. Where requirements overlap, the repository inventory MUST identify the canonical source of truth and propose explicit amendments rather than creating parallel registries or permission systems.

## 15. Decision status and next review

**Decision proposed:** adopt Capability Governance as the target model for managing skills, agents, tools, and plugins.

**Not yet decided:** final manifest schema, registry storage, policy engine, runtime isolation technology, approval roles, risk tiers, retention periods, and concrete API boundaries.

**Next required action:** inventory the current repository and compare actual implementations with Sections 4–13. Update this document through a reviewed architecture decision before treating the requirements as implementation contracts.
