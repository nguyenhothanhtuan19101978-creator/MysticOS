export interface ContextIntelligence {

    context: unknown;

    priority: number;

    confidence: number;

    pattern: string;

    insight?: string;

}
