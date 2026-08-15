import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

import type {
    MysticOSArchitectCapabilitySelection
} from "./MysticOSArchitectCapabilitySelection";

import type {
    MysticOSArchitectCapabilitySelectionContext
} from "./MysticOSArchitectCapabilitySelectionContext";

export class MysticOSArchitectAdaptiveCapabilitySelector {

    select(
        context:
            MysticOSArchitectCapabilitySelectionContext
    ):MysticOSArchitectCapabilitySelection {

        const selected:
            MysticOSArchitectCapabilityId[] = [

            "WORKSHEET_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION"

        ];

        const reasoningBasis:string[] = [
            ...context.insight.patterns
        ];

        const recommendations =
            context.insight.recommendations
                .join(" ")
                .toLowerCase();

        if (
            recommendations.includes("gap") ||
            recommendations.includes("capability")
        ){

            selected.push(
                "CAPABILITY_GAP_DETECTION"
            );

        }

        if (
            recommendations.includes("execution") ||
            recommendations.includes("impact") ||
            context.insight.confidence >= 60
        ){

            selected.push(
                "IMPROVEMENT_IMPACT_PREDICTION"
            );

        }

        /*
         * Governance and execution capabilities are deliberately
         * excluded from adaptive selection here.
         *
         * They can only be introduced after the dedicated
         * governance boundary has produced ALLOW.
         */

        if (
            context.governanceDecision ===
            "ALLOW"
        ){

            selected.push(
                "UPGRADE_GOVERNANCE",
                "UPGRADE_EXECUTION_BOUNDARY",
                "UPGRADE_VERIFICATION",
                "REALITY_FEEDBACK"
            );

        }

        return {

            cycleId:
                context.cycleId,

            selectedCapabilities:
                [...new Set(selected)],

            reasoningBasis,

            confidence:
                context.insight.confidence

        };

    }

}
