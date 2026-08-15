import type {
    MysticOSArchitectStrategyGuidance
} from "./MysticOSArchitectStrategyGuidance";

export interface MysticOSArchitectGuidedPlanningContext {

    planningContextId:string;

    objective:string;

    strategyGuidance:
        MysticOSArchitectStrategyGuidance[];

    selectedCapabilities:string[];

    strategyInfluenceApplied:boolean;

    createdAt:number;

}
