export type MysticOSArchitectAdversarialRole =
    | "ADVOCATE"
    | "CHALLENGER";

export interface MysticOSArchitectAdversarialIdentity {

    architectId:string;

    pairId:string;

    role:MysticOSArchitectAdversarialRole;

    objective:string;

    authorityLevel:"NON_AUTHORITATIVE";

    createdAt:number;

    sealed:boolean;

}
