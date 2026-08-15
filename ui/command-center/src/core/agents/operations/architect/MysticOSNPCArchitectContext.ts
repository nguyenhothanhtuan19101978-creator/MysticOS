import type {
    MysticOSNPCArchitectCapability
} from "./MysticOSNPCArchitectCapability";

export interface MysticOSNPCArchitectContext {

    agentId:string;

    capabilities:
        MysticOSNPCArchitectCapability[];

    observationCount:number;

    decisionCount:number;

    executionCount:number;

    verificationCount:number;

}
