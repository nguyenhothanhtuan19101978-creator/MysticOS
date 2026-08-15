import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

export interface MysticOSArchitectCapabilitySelectionContext {

    cycleId:string;

    insight:
        MysticOSArchitectReasoningInsight;

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

}
