import type {
    MysticOSArchitectCapabilityBinding
} from "./MysticOSArchitectCapabilityBinding";

export class MysticOSArchitectCapabilityRegistry {

    private readonly bindings:
        MysticOSArchitectCapabilityBinding[] = [

        {
            capabilityId:
                "WORKSHEET_INGESTION",

            name:
                "Worksheet Ingestion",

            phase:
                "OBSERVE",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "WORKSHEET_SEMANTIC_INTERPRETATION",

            name:
                "Worksheet Semantic Interpretation",

            phase:
                "INTERPRET",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "CAPABILITY_GAP_DETECTION",

            name:
                "Capability Gap Detection",

            phase:
                "REASON",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "IMPROVEMENT_IMPACT_PREDICTION",

            name:
                "Improvement Impact Prediction",

            phase:
                "RECOMMEND",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "UPGRADE_GOVERNANCE",

            name:
                "Upgrade Governance",

            phase:
                "GOVERN",

            enabled:true,

            requiresGovernance:true
        },

        {
            capabilityId:
                "UPGRADE_EXECUTION_BOUNDARY",

            name:
                "Upgrade Execution Boundary",

            phase:
                "EXECUTE",

            enabled:true,

            requiresGovernance:true
        },

        {
            capabilityId:
                "UPGRADE_VERIFICATION",

            name:
                "Upgrade Verification",

            phase:
                "VERIFY",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "REALITY_FEEDBACK",

            name:
                "Reality Feedback",

            phase:
                "LEARN",

            enabled:true,

            requiresGovernance:false
        }

    ];

    list():
        MysticOSArchitectCapabilityBinding[] {

        return [
            ...this.bindings
        ];

    }

    find(
        capabilityId:
            MysticOSArchitectCapabilityBinding["capabilityId"]
    ){

        return this.bindings.find(
            binding =>
                binding.capabilityId ===
                capabilityId
        );

    }

}
