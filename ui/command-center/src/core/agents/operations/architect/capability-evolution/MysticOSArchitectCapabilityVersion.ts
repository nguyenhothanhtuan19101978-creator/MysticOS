export type MysticOSCapabilityVersionStatus =
    | "CANARY"
    | "ACTIVE"
    | "ROLLED_BACK"
    | "RETIRED";

export interface MysticOSArchitectCapabilityVersion {

    versionId:string;

    architectId:string;

    pairId:string;

    capabilityId:string;

    version:number;

    parentVersionId:string | null;

    behavior:string;

    sourceProposalId:string;

    status:MysticOSCapabilityVersionStatus;

    createdAt:number;

    activatedAt:number | null;

    retiredAt:number | null;

    sealed:boolean;

}
