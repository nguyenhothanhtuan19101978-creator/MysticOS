export interface MysticOSArchitectArgument {

    argumentId:string;

    pairId:string;

    architectId:string;

    role:
        "ADVOCATE"
        | "CHALLENGER";

    proposition:string;

    supportingEvidenceIds:string[];

    assumptions:string[];

    risks:string[];

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
