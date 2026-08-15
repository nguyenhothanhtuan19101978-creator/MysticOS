import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanValidationFinding
} from "./MysticOSArchitectPlanValidationResult";

export class MysticOSArchitectPlanValidationRules {

    validate(
        plan:
            MysticOSArchitectPlan
    ):MysticOSArchitectPlanValidationFinding[] {

        const findings:
            MysticOSArchitectPlanValidationFinding[] = [];

        findings.push({

            findingId:
                "PLAN-001",

            severity:
                plan.goal.trim().length > 0
                    ? "INFO"
                    : "CRITICAL",

            rule:
                "GOAL_REQUIRED",

            message:
                plan.goal.trim().length > 0
                    ? "Plan goal is defined."
                    : "Plan goal is missing.",

            passed:
                plan.goal.trim().length > 0

        });

        findings.push({

            findingId:
                "PLAN-002",

            severity:
                plan.evidence.length > 0
                    ? "INFO"
                    : "CRITICAL",

            rule:
                "EVIDENCE_REQUIRED",

            message:
                plan.evidence.length > 0
                    ? "Plan contains evidence."
                    : "Plan has no evidence.",

            passed:
                plan.evidence.length > 0

        });

        findings.push({

            findingId:
                "PLAN-003",

            severity:
                plan.steps.length > 0
                    ? "INFO"
                    : "CRITICAL",

            rule:
                "STEPS_REQUIRED",

            message:
                plan.steps.length > 0
                    ? "Plan contains execution steps."
                    : "Plan contains no steps.",

            passed:
                plan.steps.length > 0

        });

        const executionStep =
            plan.steps.find(
                step =>
                    step.capability ===
                    "UPGRADE_EXECUTION_BOUNDARY"
            );

        const governanceStep =
            plan.steps.find(
                step =>
                    step.capability ===
                    "UPGRADE_GOVERNANCE"
            );

        if (
            executionStep
        ){

            findings.push({

                findingId:
                    "PLAN-004",

                severity:
                    governanceStep &&
                    executionStep.dependsOn.includes(
                        governanceStep.stepId
                    )
                        ? "INFO"
                        : "CRITICAL",

                rule:
                    "EXECUTION_REQUIRES_GOVERNANCE",

                message:
                    governanceStep &&
                    executionStep.dependsOn.includes(
                        governanceStep.stepId
                    )
                        ? "Execution depends on governance."
                        : "Execution does not depend on governance.",

                passed:
                    Boolean(
                        governanceStep &&
                        executionStep.dependsOn.includes(
                            governanceStep.stepId
                        )
                    )

            });

        }

        if (
            plan.riskLevel ===
            "HIGH"
        ){

            findings.push({

                findingId:
                    "PLAN-005",

                severity:
                    plan.governanceRequired
                        ? "INFO"
                        : "CRITICAL",

                rule:
                    "HIGH_RISK_GOVERNANCE",

                message:
                    plan.governanceRequired
                        ? "High-risk plan requires governance."
                        : "High-risk plan bypasses governance.",

                passed:
                    plan.governanceRequired

            });

        }

        findings.push({

            findingId:
                "PLAN-006",

            severity:
                plan.expectedOutcome.trim().length > 0
                    ? "INFO"
                    : "WARNING",

            rule:
                "EXPECTED_OUTCOME",

            message:
                plan.expectedOutcome.trim().length > 0
                    ? "Expected outcome is defined."
                    : "Expected outcome is missing.",

            passed:
                plan.expectedOutcome.trim().length > 0

        });

        return findings;

    }

}
