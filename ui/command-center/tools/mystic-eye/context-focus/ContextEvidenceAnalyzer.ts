export interface EvidenceResult {
    evidenceCount: number;
    reliability: number;
}

export class ContextEvidenceAnalyzer {
    analyze(
        input: unknown,
    ): EvidenceResult {
        void input;

        return {
            evidenceCount: 1,
            reliability: 0.5,
        };
    }
}