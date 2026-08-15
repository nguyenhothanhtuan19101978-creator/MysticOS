export type MysticOSArchitectReasoningAdjustment =
    | "REINFORCE"
    | "CAUTION"
    | "AVOID"
    | "ESCALATE";

export interface MysticOSArchitectAdaptiveReasoning {

    reasoningId:string;

    pairId:string;

    contextKey:string;

    adjustment:MysticOSArchitectReasoningAdjustment;

    priorExperienceIds:string[];

    lessons:string[];

    rationale:string;

    confidence:number;

    constitutionOverrideAllowed:boolean;

    founderIntentOverrideAllowed:boolean;

    createdAt:number;

    sealed:boolean;

}
