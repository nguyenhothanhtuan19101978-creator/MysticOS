export interface MysticOSArchitectConstitutionalEvidence {

    evidenceId:string;

    source:
        "CONSTITUTION"
        | "FOUNDER_INTENT"
        | "REALITY"
        | "ARCHITECTURE";

    statement:string;

    priority:number;

    confidence:number;

    immutable:boolean;

    createdAt:number;

    sealed:boolean;

}
