# Council architecture investigation notes

This page preserves the current investigation checkpoint. Source code and tests on the checked-out commit remain authoritative.

## Last known integration change

At commit e294df80c8fe0dcb5764443f39a80a2f507547b0, src/core/kernel/boot/bootCommunication.ts wires:

- CouncilDailyWorkInvocation with CouncilBicanhAutonomousEvidenceWorkInvocation.
- CouncilWorkLoop with CouncilDailyWorkInvocation.

The purpose was to avoid constructing the daily work invocation and work loop without the autonomous evidence dependency. Re-read the current constructors and call graph before relying on this note.

## Unresolved test-contract concern

Test file:

src/core/council/work/CouncilWork.autonomous-evidence.decision-context.production.test.ts

The test named “fails closed when Reality Inspection passes without a verifier” was changed to assert a blocked result, DAILY_WORK_FAILED, null final response, and zero iterations when no verifier is injected. Those assertions do not establish that Reality Inspection actually ran and passed before the system blocked. The name and evidence may describe different scopes. Inspect test setup and invocation path; do not weaken assertions or rename the test merely to make it pass.

## Next investigation

1. List existing tests for CouncilEvidenceAuthorityEvaluator, CouncilBicanhAutonomousEvidenceWork, and Reality Inspection.
2. Read relevant implementation and tests together.
3. Map each contract condition to input, execution path, and asserted result.
4. Re-run targeted tests on the current commit to establish present behavior.
5. Only then decide whether implementation, test setup, or expected contract needs a change.

Do not infer that the complete security contract is satisfied from the two reported passing tests alone.
