export type MysticOSCapabilityHealth =
    | "STRONG"
    | "STABLE"
    | "DEGRADED"
    | "WEAK";

export interface MysticOSArchitectCapabilityAssessment {

    assessmentId:string;

    architectId:string;

    capabilityId:string;

    capabilityName:string;

    performanceScore:number;

    expectedScore:number;

    gap:number;

    health:MysticOSCapabilityHealth;

    evidenceIds:string[];

    assessedAt:number;

    sealed:boolean;

}
