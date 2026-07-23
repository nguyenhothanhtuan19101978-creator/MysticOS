export interface Concept {

    id: string;

    name: string;

    category: string;

    confidence: number;

    metadata?: Record<string, unknown>;

}