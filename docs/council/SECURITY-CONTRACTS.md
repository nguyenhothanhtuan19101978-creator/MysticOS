# Council security-contract principles

This page records operational constraints for investigating Council security behavior. Exact contract semantics must be confirmed from current source, tests, and design decisions.

## Required discipline

- Fail closed when required authority or verification evidence is absent.
- Distinguish observation, evidence validation, authority, and decision readiness.
- A successful Reality Inspection is not automatically proof that evidence is authoritative.
- A missing verifier is not successful verification.
- Do not weaken tests or alter expected error codes merely to make a suite green.
- A test must exercise the condition stated by its name and assert the relevant security boundary.
- A unit test passing is evidence only for behavior it actually executes and asserts.
- Do not claim the entire security contract is satisfied from a narrow test suite.

## Investigation checkpoint: evaluator discrepancies

Prior runs reportedly observed:

1. Expected BICANH_FILE_EVIDENCE_UNAVAILABLE but received BICANH_REALITY_PROOF_REJECTED.
2. Expected reasons: [] for valid authoritative evidence but received ["BICANH_EVIDENCE_AUTHORITATIVE"].

These observations are historical and must be re-run on the current checkout before being called current failures. Do not change CouncilEvidenceAuthorityEvaluator.ts until the intended contract and path producing each result are understood.

## Evidence labels

- PASS: a named check completed successfully.
- FAIL: a named check completed and failed.
- BLOCKED: the system explicitly prevented continuation or required prerequisites were unavailable.
- NOT VERIFIED: no sufficient observation exists.

Name the scope of a claim, e.g. “the targeted test passed”, not “Council security is proven”.
