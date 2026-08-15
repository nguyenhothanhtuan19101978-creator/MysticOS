import type {
    MysticOSArchitectEvolutionPlan
} from "../evolution/MysticOSArchitectEvolutionPlanner";

import type {
    MysticOSArchitectCapabilityVersion
} from "./MysticOSArchitectCapabilityVersion";

import type {
    MysticOSArchitectCapabilityEvolutionExecution
} from "./MysticOSArchitectCapabilityEvolutionExecution";

export class MysticOSArchitectCapabilityEvolutionEngine {

    createCanary(
        plan:MysticOSArchitectEvolutionPlan,
        capabilityId:string,
        currentVersion:MysticOSArchitectCapabilityVersion | null
    ):{

        version:MysticOSArchitectCapabilityVersion;

        execution:MysticOSArchitectCapabilityEvolutionExecution;

    }{

        if (
            !plan.sealed
        ){

            throw new Error(
                "Only sealed evolution plans may create capability versions."
            );

        }

        if (
            plan.decision !==
            "ALLOW"
        ){

            throw new Error(
                "Only governance-approved evolution may execute."
            );

        }

        const nextVersion =
            currentVersion
                ? currentVersion.version + 1
                : 1;

        const now =
            Date.now();

        const versionId =
            plan.planId +
            "-capability-v" +
            nextVersion;

        const version:
            MysticOSArchitectCapabilityVersion = {

            versionId,

            architectId:
                plan.architectId,

            pairId:
                plan.pairId,

            capabilityId,

            version:
                nextVersion,

            parentVersionId:
                currentVersion
                    ? currentVersion.versionId
                    : null,

            behavior:
                plan.targetCapability,

            sourceProposalId:
                plan.proposalId,

            status:
                "CANARY",

            createdAt:
                now,

            activatedAt:
                null,

            retiredAt:
                null,

            sealed:true

        };

        const execution:
            MysticOSArchitectCapabilityEvolutionExecution = {

            executionId:
                versionId +
                "-execution",

            proposalId:
                plan.proposalId,

            architectId:
                plan.architectId,

            pairId:
                plan.pairId,

            capabilityId,

            previousVersionId:
                currentVersion
                    ? currentVersion.versionId
                    : null,

            newVersionId:
                versionId,

            stage:
                "CANARY",

            status:
                "APPLIED",

            createdAt:
                now,

            sealed:true

        };

        return {
            version,
            execution
        };

    }

    activate(
        version:MysticOSArchitectCapabilityVersion,
        verificationPassed:boolean
    ):MysticOSArchitectCapabilityVersion {

        if (
            !version.sealed
        ){

            throw new Error(
                "Only sealed capability versions may be activated."
            );

        }

        if (
            version.status !==
            "CANARY"
        ){

            throw new Error(
                "Only canary capability versions may be activated."
            );

        }

        if (
            !verificationPassed
        ){

            throw new Error(
                "Failed verification cannot activate a capability version."
            );

        }

        return {

            ...version,

            status:
                "ACTIVE",

            activatedAt:
                Date.now()

        };

    }

    rollback(
        version:MysticOSArchitectCapabilityVersion
    ):MysticOSArchitectCapabilityVersion {

        if (
            !version.sealed
        ){

            throw new Error(
                "Only sealed capability versions may rollback."
            );

        }

        if (
            version.status ===
            "RETIRED"
        ){

            throw new Error(
                "Retired capability version cannot rollback."
            );

        }

        return {

            ...version,

            status:
                "ROLLED_BACK",

            retiredAt:
                Date.now()

        };

    }

}
