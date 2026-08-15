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
