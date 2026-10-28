export interface ContextFocusSignal {
    source: string;
    context: unknown;
    priority?: number;
}

export interface FocusedContext {
    source: string;
    summary: unknown;
    confidence: number;
}
