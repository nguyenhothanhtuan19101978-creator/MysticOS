import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export interface MysticOSArchitectMemory {

    experiences:
        MysticOSArchitectExperience[];

    totalCycles:number;

    successfulCycles:number;

    haltedCycles:number;

}
