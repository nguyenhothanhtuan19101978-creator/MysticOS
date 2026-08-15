import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

export interface MysticOSArchitectCapabilitySelection {

    cycleId:string;

    selectedCapabilities:
        MysticOSArchitectCapabilityId[];

    reasoningBasis:string[];

    confidence:number;

}
