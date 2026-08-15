# tools/dev/mck-operation-architect-041-improvement-execution.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-041 ==="
Write-Host "Autonomous Improvement Execution & Feedback Closure"
Write-Host ""

$root = "src/core/agents/operations/architect/execution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Execution Authorization"

@"
export interface MysticOSArchitectExecutionAuthorization {

    authorizationId:string;

    proposalId:string;

    pairId:string;

    capabilityId:string;

    deliberationOutcome:
        "CONSENSUS"
        | "DISSENT"
        | "INCONCLUSIVE";

    governanceDecision:
        "ALLOW"
        | "DENY";

    authorizedBy:string;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionAuthorization.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Execution Receipt"

@"
export type MysticOSArchitectExecutionStatus =
    | "EXECUTED"
    | "ROLLED_BACK"
    | "BLOCKED";

export interface MysticOSArchitectExecutionReceipt {

    executionId:string;

    authorizationId:string;

    proposalId:string;

    pairId:string;

    capabilityId:string;

    status:MysticOSArchitectExecutionStatus;

    previousVersionId:string | null;

    newVersionId:string | null;

    startedAt:number;

    completedAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionReceipt.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Execution Boundary"

@"
import type {
    MysticOSArchitectExecutionAuthorization
} from "./MysticOSArchitectExecutionAuthorization";

import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionReceipt";

export class MysticOSArchitectImprovementExecutionBoundary {

    authorize(
        proposalId:string,
        pairId:string,
        capabilityId:string,
        deliberationOutcome:
            "CONSENSUS"
            | "DISSENT"
            | "INCONCLUSIVE",
        governanceDecision:
            "ALLOW"
            | "DENY"
    ):MysticOSArchitectExecutionAuthorization {

        if (
            deliberationOutcome !==
            "CONSENSUS"
        ){

            return {

                authorizationId:
                    proposalId +
                    "-blocked-" +
                    Date.now(),

                proposalId,

                pairId,

                capabilityId,

                deliberationOutcome,

                governanceDecision:
                    "DENY",

                authorizedBy:
                    "MCK-OPERATION-ARCHITECT-041",

                reason:
                    "Execution requires dual-agent consensus.",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            governanceDecision !==
            "ALLOW"
        ){

            return {

                authorizationId:
                    proposalId +
                    "-denied-" +
                    Date.now(),

                proposalId,

                pairId,

                capabilityId,

                deliberationOutcome,

                governanceDecision:
                    "DENY",

                authorizedBy:
                    "MCK-OPERATION-ARCHITECT-041",

                reason:
                    "Governance did not authorize execution.",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            authorizationId:
                proposalId +
                "-authorized-" +
                Date.now(),

            proposalId,

            pairId,

            capabilityId,

            deliberationOutcome,

            governanceDecision:

                "ALLOW",

            authorizedBy:
                "MCK-OPERATION-ARCHITECT-041",

            reason:
                "Dual-agent consensus and governance approval confirmed.",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    execute(
        authorization:MysticOSArchitectExecutionAuthorization,
        previousVersionId:string | null,
        newVersionId:string | null
    ):MysticOSArchitectExecutionReceipt {

        if (
            !authorization.sealed
        ){

            throw new Error(
                "Unsealed authorization cannot execute an improvement."
            );

        }

        const startedAt =
            Date.now();

        if (
            authorization.governanceDecision !==
            "ALLOW"
        ){

            return {

                executionId:
                    authorization.authorizationId +
                    "-execution",

                authorizationId:
                    authorization.authorizationId,

                proposalId:
                    authorization.proposalId,

                pairId:
                    authorization.pairId,

                capabilityId:
                    authorization.capabilityId,

                status:
                    "BLOCKED",

                previousVersionId,

                newVersionId:
                    null,

                startedAt,

                completedAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            !newVersionId
        ){

            throw new Error(
                "Authorized execution requires a new capability version."
            );

        }

        return {

            executionId:
                authorization.authorizationId +
                "-execution",

            authorizationId:
                authorization.authorizationId,

            proposalId:
                authorization.proposalId,

            pairId:
                authorization.pairId,

            capabilityId:
                authorization.capabilityId,

            status:
                "EXECUTED",

            previousVersionId,

            newVersionId,

            startedAt,

            completedAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementExecutionBoundary.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Execution Registry"

@"
import type {
    MysticOSArchitectExecutionAuthorization
} from "./MysticOSArchitectExecutionAuthorization";

import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionReceipt";

export class MysticOSArchitectExecutionRegistry {

    private readonly authorizations =
        new Map<
            string,
            MysticOSArchitectExecutionAuthorization
        >();

    private readonly executions =
        new Map<
            string,
            MysticOSArchitectExecutionReceipt
        >();

    registerAuthorization(
        authorization:MysticOSArchitectExecutionAuthorization
    ){

        if (
            !authorization.sealed
        ){

            throw new Error(
                "Only sealed authorization may be registered."
            );

        }

        this.authorizations.set(
            authorization.authorizationId,
            authorization
        );

        return authorization;

    }

    registerExecution(
        execution:MysticOSArchitectExecutionReceipt
    ){

        if (
            !execution.sealed
        ){

            throw new Error(
                "Only sealed execution receipts may be registered."
            );

        }

        this.executions.set(
            execution.executionId,
            execution
        );

        return execution;

    }

    getExecution(
        executionId:string
    ){

        return this.executions.get(
            executionId
        );

    }

    getByPair(
        pairId:string
    ){

        return [
            ...this.executions.values()
        ].filter(
            execution =>
                execution.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionRegistry.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Feedback Closure"

@"
import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionReceipt";

export type MysticOSArchitectClosureState =
    | "AWAITING_REALITY"
    | "VERIFIED"
    | "ROLLBACK_REQUIRED"
    | "BLOCKED";

export interface MysticOSArchitectImprovementClosure {

    closureId:string;

    executionId:string;

    pairId:string;

    capabilityId:string;

    state:MysticOSArchitectClosureState;

    verificationId:string | null;

    learningSignal:
        "PENDING"
        | "POSITIVE"
        | "NEGATIVE"
        | "INSUFFICIENT";

    reason:string;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectImprovementClosureEngine {

    create(
        execution: MysticOSArchitectExecutionReceipt
    ):MysticOSArchitectImprovementClosure {

        if (
            !execution.sealed
        ){

            throw new Error(
                "Unsealed execution cannot enter feedback closure."
            );

        }

        if (
            execution.status ===
            "BLOCKED"
        ){

            return {

                closureId:
                    execution.executionId +
                    "-closure",

                executionId:
                    execution.executionId,

                pairId:
                    execution.pairId,

                capabilityId:
                    execution.capabilityId,

                state:
                    "BLOCKED",

                verificationId:
                    null,

                learningSignal:
                    "INSUFFICIENT",

                reason:
                    "Execution was blocked before capability mutation.",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            closureId:
                execution.executionId +
                "-closure",

            executionId:
                execution.executionId,

            pairId:
                execution.pairId,

            capabilityId:
                execution.capabilityId,

            state:
                "AWAITING_REALITY",

            verificationId:
                null,

            learningSignal:
                "PENDING",

            reason:
                "Execution completed and awaits Reality verification.",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    applyVerification(
        closure:MysticOSArchitectImprovementClosure,
        verification:
            "PASS"
            | "FAIL"
            | "INCONCLUSIVE",
        verificationId:string
    ):MysticOSArchitectImprovementClosure {

        if (
            !closure.sealed
        ){

            throw new Error(
                "Unsealed closure cannot receive verification."
            );

        }

        if (
            verification ===
            "PASS"
        ){

            return {

                ...closure,

                state:
                    "VERIFIED",

                verificationId,

                learningSignal:
                    "POSITIVE",

                reason:
                    "Reality verification confirmed the improvement."

            };

        }

        if (
            verification ===
            "FAIL"
        ){

            return {

                ...closure,

                state:
                    "ROLLBACK_REQUIRED",

                verificationId,

                learningSignal:
                    "NEGATIVE",

                reason:
                    "Reality verification detected regression."

            };

        }

        return {

            ...closure,

            state:
                "AWAITING_REALITY",

            verificationId,

            learningSignal:
                "INSUFFICIENT",

            reason:
                "Reality evidence remains inconclusive."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementClosure.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Learning Feedback Adapter"

@"
import type {
    MysticOSArchitectImprovementClosure
} from "./MysticOSArchitectImprovementClosure";

export class MysticOSArchitectLearningFeedbackAdapter {

    toLearningSignal(
        closure:MysticOSArchitectImprovementClosure
    ){

        if (
            !closure.sealed
        ){

            throw new Error(
                "Unsealed closure cannot produce learning."
            );

        }

        return {

            signalId:
                closure.closureId +
                "-learning",

            pairId:
                closure.pairId,

            capabilityId:
                closure.capabilityId,

            type:
                closure.learningSignal ===
                "POSITIVE"
                    ? "SUCCESS"
                    : closure.learningSignal ===
                      "NEGATIVE"
                        ? "REGRESSION"
                        : "INSUFFICIENT_EVIDENCE",

            sourceExecutionId:
                closure.executionId,

            sourceVerificationId:
                closure.verificationId,

            sourceDeliberationId:
                null,

            lesson:
                closure.reason,

            confidence:
                closure.learningSignal ===
                "POSITIVE"
                    ? 90
                    : closure.learningSignal ===
                      "NEGATIVE"
                        ? 95
                        : 40,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningFeedbackAdapter.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Tests"

@"
import {
    MysticOSArchitectImprovementExecutionBoundary
} from "../MysticOSArchitectImprovementExecutionBoundary";

import {
    MysticOSArchitectExecutionRegistry
} from "../MysticOSArchitectExecutionRegistry";

import {
    MysticOSArchitectImprovementClosureEngine
} from "../MysticOSArchitectImprovementClosure";

import {
    MysticOSArchitectLearningFeedbackAdapter
} from "../MysticOSArchitectLearningFeedbackAdapter";

export function MysticOSArchitectImprovementExecutionTest(){

    const boundary =
        new MysticOSArchitectImprovementExecutionBoundary();

    const registry =
        new MysticOSArchitectExecutionRegistry();

    const closureEngine =
        new MysticOSArchitectImprovementClosureEngine();

    const feedback =
        new MysticOSArchitectLearningFeedbackAdapter();

    const denied =
        boundary.authorize(

            "proposal-001",

            "pair-001",

            "reasoning",

            "DISSENT",

            "ALLOW"

        );

    if (
        denied.governanceDecision !==
        "DENY"
    ){

        throw new Error(
            "Dissent must prevent execution authorization."
        );

    }

    const blocked =
        boundary.execute(
            denied,
            "v4",
            "v5"
        );

    if (
        blocked.status !==
        "BLOCKED"
    ){

        throw new Error(
            "Denied authorization must block execution."
        );

    }

    const allowed =
        boundary.authorize(

            "proposal-002",

            "pair-001",

            "reasoning",

            "CONSENSUS",

            "ALLOW"

        );

    if (
        allowed.governanceDecision !==
        "ALLOW"
    ){

        throw new Error(
            "Consensus plus governance approval must authorize execution."
        );

    }

    registry.registerAuthorization(
        allowed
    );

    const execution =
        boundary.execute(
            allowed,
            "v4",
            "v5"
        );

    if (
        execution.status !==
        "EXECUTED"
    ){

        throw new Error(
            "Authorized improvement must execute."
        );

    }

    registry.registerExecution(
        execution
    );

    const closure =
        closureEngine.create(
            execution
        );

    if (
        closure.state !==
        "AWAITING_REALITY"
    ){

        throw new Error(
            "Executed improvement must await Reality verification."
        );

    }

    const verified =
        closureEngine.applyVerification(
            closure,
            "PASS",
            "verification-002"
        );

    if (
        verified.state !==
        "VERIFIED"
    ){

        throw new Error(
            "Passing Reality verification must close improvement successfully."
        );

    }

    if (
        verified.learningSignal !==
        "POSITIVE"
    ){

        throw new Error(
            "Successful improvement must produce positive learning."
        );

    }

    const learningSignal =
        feedback.toLearningSignal(
            verified
        );

    if (
        learningSignal.type !==
        "SUCCESS"
    ){

        throw new Error(
            "Positive closure must become SUCCESS learning."
        );

    }

    const failed =
        closureEngine.applyVerification(
            closure,
            "FAIL",
            "verification-fail"
        );

    if (
        failed.state !==
        "ROLLBACK_REQUIRED"
    ){

        throw new Error(
            "Failed Reality verification must require rollback."
        );

    }

    const failedLearning =
        feedback.toLearningSignal(
            failed
        );

    if (
        failedLearning.type !==
        "REGRESSION"
    ){

        throw new Error(
            "Failed improvement must become REGRESSION learning."
        );

    }

    const inconclusive =
        closureEngine.applyVerification(
            closure,
            "INCONCLUSIVE",
            "verification-inconclusive"
        );

    if (
        inconclusive.state !==
        "AWAITING_REALITY"
    ){

        throw new Error(
            "Inconclusive verification must keep the loop open."
        );

    }

    if (
        registry.getByPair(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Execution registry must retain the executed improvement."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-041 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectImprovementExecution.test.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-041 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-041 Complete."
Write-Host ""