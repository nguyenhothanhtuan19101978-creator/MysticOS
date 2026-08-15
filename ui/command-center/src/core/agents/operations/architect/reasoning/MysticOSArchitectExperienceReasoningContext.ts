import type {
    MysticOSArchitectExperience
} from "../memory/MysticOSArchitectExperience";

export interface MysticOSArchitectExperienceReasoningContext {

    currentCycleId:string;

    relevantExperiences:
        MysticOSArchitectExperience[];

    historicalSuccessCount:number;

    historicalHaltCount:number;

    experienceInfluence:number;

}
