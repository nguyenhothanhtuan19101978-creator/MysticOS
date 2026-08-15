import {
    MysticOSArchitectAdaptiveCapabilitySelector
} from "../MysticOSArchitectAdaptiveCapabilitySelector";

export function MysticOSArchitectAdaptiveCapabilitySelectionTest(){

    const selector =
        new MysticOSArchitectAdaptiveCapabilitySelector();

    const insight = {

        insightId:
            "insight-001",

        cycleId:
            "cycle-001",

        sourceExperienceIds:[
            "experience-001"
        ],

        patterns:[
            "Previous cycles contain verified successful outcomes.",
            "Previous cycles contain governance or execution halts."
        ],

        recommendations:[
            "Reuse verified execution patterns as candidate evidence.",
            "Inspect historical halt causes before recommending execution."
        ],

        confidence:80,

        timestamp:
            Date.now()

    };

    const review =
        selector.select({

            cycleId:
                "cycle-review",

            insight,

            governanceDecision:
                "REVIEW"

        });

    if (
        review.selectedCapabilities.includes(
            "UPGRADE_EXECUTION_BOUNDARY"
        )
    ){

        throw new Error(
            "REVIEW must not select execution capability"
        );

    }

    if (
        review.selectedCapabilities.includes(
            "UPGRADE_GOVERNANCE"
        )
    ){

        throw new Error(
            "REVIEW must not select governance execution path"
        );

    }

    const blocked =
        selector.select({

            cycleId:
                "cycle-block",

            insight,

            governanceDecision:
                "BLOCK"

        });

    if (
        blocked.selectedCapabilities.includes(
            "UPGRADE_EXECUTION_BOUNDARY"
        )
    ){

        throw new Error(
            "BLOCK must not select execution capability"
        );

    }

    const allowed =
        selector.select({

            cycleId:
                "cycle-allow",

            insight,

            governanceDecision:
                "ALLOW"

        });

    if (
        !allowed.selectedCapabilities.includes(
            "UPGRADE_EXECUTION_BOUNDARY"
        )
    ){

        throw new Error(
            "ALLOW should expose execution capability"
        );

    }

    if (
        !allowed.selectedCapabilities.includes(
            "UPGRADE_VERIFICATION"
        )
    ){

        throw new Error(
            "ALLOW should expose verification capability"
        );

    }

    if (
        !allowed.selectedCapabilities.includes(
            "REALITY_FEEDBACK"
        )
    ){

        throw new Error(
            "ALLOW should expose reality feedback capability"
        );

    }

    if (
        !allowed.selectedCapabilities.includes(
            "CAPABILITY_GAP_DETECTION"
        )
    ){

        throw new Error(
            "Reasoning evidence should select gap detection"
        );

    }

    return
        "MysticOS Architect Adaptive Capability Selection PASS";

}
