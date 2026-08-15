import {
    MysticOSArchitectCapabilityBindingEngine
} from "./MysticOSArchitectCapabilityBindingEngine";

export class MysticOSArchitectCapabilityGateway {

    private readonly engine:
        MysticOSArchitectCapabilityBindingEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectCapabilityBindingEngine();

    }

    invokeObservationCapability(){

        return this.engine.invoke(
            "WORKSHEET_INGESTION",
            "OBSERVE"
        );

    }

    invokeInterpretationCapability(){

        return this.engine.invoke(
            "WORKSHEET_SEMANTIC_INTERPRETATION",
            "INTERPRET"
        );

    }

    invokeReasoningCapability(){

        return this.engine.invoke(
            "CAPABILITY_GAP_DETECTION",
            "REASON"
        );

    }

    invokeImpactCapability(){

        return this.engine.invoke(
            "IMPROVEMENT_IMPACT_PREDICTION",
            "RECOMMEND"
        );

    }

    invokeGovernanceCapability(
        decision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ){

        return this.engine.invoke(
            "UPGRADE_GOVERNANCE",
            "GOVERN",
            decision
        );

    }

    invokeExecutionCapability(
        decision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ){

        return this.engine.invoke(
            "UPGRADE_EXECUTION_BOUNDARY",
            "EXECUTE",
            decision
        );

    }

    invokeVerificationCapability(){

        return this.engine.invoke(
            "UPGRADE_VERIFICATION",
            "VERIFY"
        );

    }

    invokeRealityFeedbackCapability(){

        return this.engine.invoke(
            "REALITY_FEEDBACK",
            "LEARN"
        );

    }

}
