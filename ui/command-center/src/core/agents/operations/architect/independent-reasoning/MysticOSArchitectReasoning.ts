export interface MysticOSArchitectReasoning {

    reasoningId:string;

    pairId:string;

    architectId:string;

    observationId:string;

    hypothesis:string;

    assumptions:string[];

    reasoning:string[];

    confidence:number;

    generatedAt:number;

    sealed:boolean;

}
