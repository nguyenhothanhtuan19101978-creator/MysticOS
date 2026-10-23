export interface FounderCommandIntelligenceContext {

    commandId: string;

    intent: string;

    executor: string;

    timestamp: number;

}



export interface FounderCommandIntelligenceInsight {

    insightId: string;

    commandId: string;

    category: string;

    confidence: number;

    timestamp: number;

}
