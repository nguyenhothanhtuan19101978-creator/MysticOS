import type {
    MysticOSArchitectCapabilitySelection
} from "../selection/MysticOSArchitectCapabilitySelection";

import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

import {
    MysticOSArchitectAutonomousPlanningEngine
} from "./MysticOSArchitectAutonomousPlanningEngine";

export class MysticOSArchitectPlanningAdapter {

    private readonly engine:
        MysticOSArchitectAutonomousPlanningEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectAutonomousPlanningEngine();

    }

    plan(
        cycleId:string,
        goal:string,
        insight:
            MysticOSArchitectReasoningInsight,
        selection:
            MysticOSArchitectCapabilitySelection,
        evidence:string[] = []
    ){

        return this.engine.createPlan({

            cycleId,

            goal,

            insight,

            selection,

            evidence

        });

    }

}
