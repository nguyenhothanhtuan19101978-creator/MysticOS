import type {
    MysticOSArchitectCapabilitySelection
} from "../selection/MysticOSArchitectCapabilitySelection";

import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

export interface MysticOSArchitectPlanningContext {

    cycleId:string;

    goal:string;

    insight:
        MysticOSArchitectReasoningInsight;

    selection:
        MysticOSArchitectCapabilitySelection;

    evidence:string[];

}
