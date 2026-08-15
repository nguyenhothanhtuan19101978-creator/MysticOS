import type {
    MysticOSArchitectObservation
} from "./MysticOSArchitectObservation";

export interface MysticOSArchitectIndependentContext {

    pairId:string;

    architectId:string;

    observation:
        MysticOSArchitectObservation;

    priorReasoningVisible:boolean;

    reasoningStartedAt:number;

    sealed:boolean;

}
