import type {
    MysticOSArchitectCapabilityId
} from "./MysticOSArchitectCapabilityId";

export interface MysticOSArchitectCapabilityBinding {

    capabilityId:
        MysticOSArchitectCapabilityId;

    name:string;

    phase:
        | "OBSERVE"
        | "INTERPRET"
        | "REASON"
        | "RECOMMEND"
        | "GOVERN"
        | "EXECUTE"
        | "VERIFY"
        | "LEARN";

    enabled:boolean;

    requiresGovernance:boolean;

}
