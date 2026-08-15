export type MysticOSPairCapabilityState =
    | "SYNCHRONIZED"
    | "DIVERGED"
    | "PENDING"
    | "BLOCKED";

export interface MysticOSArchitectPairCapabilityState {

    pairId:string;

    capabilityId:string;

    architectAVersionId:string | null;

    architectBVersionId:string | null;

    sharedVersionId:string | null;

    state:MysticOSPairCapabilityState;

    synchronizedAt:number | null;

    sealed:boolean;

}
