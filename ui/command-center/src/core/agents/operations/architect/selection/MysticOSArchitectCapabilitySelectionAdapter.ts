import {
    MysticOSArchitectAdaptiveCapabilitySelector
} from "./MysticOSArchitectAdaptiveCapabilitySelector";

import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

export class MysticOSArchitectCapabilitySelectionAdapter {

    private readonly selector:
        MysticOSArchitectAdaptiveCapabilitySelector;

    constructor(){

        this.selector =
            new MysticOSArchitectAdaptiveCapabilitySelector();

    }

    select(
        cycleId:string,
        insight:
            MysticOSArchitectReasoningInsight,
        governanceDecision?:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ){

        return this.selector.select({

            cycleId,

            insight,

            governanceDecision

        });

    }

}
