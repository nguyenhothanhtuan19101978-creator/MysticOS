interface LearningSignal {
    readonly signal?: {
        readonly category?: string;
        readonly signal?: string;
    };
}

export class ImprovementProposalGenerator {
    generate(
        learningSignal: LearningSignal
    ): {
        readonly source: "MYSTIC_EYE";
        readonly type: "IMPROVEMENT_PROPOSAL";
        readonly status: "PROPOSED";
        readonly observation: {
            readonly area?: string;
            readonly signal?: string;
        };
        readonly recommendation: string;
        readonly approval: "FOUNDER_REQUIRED";
    } {
        return {
            source: "MYSTIC_EYE",
            type:
                "IMPROVEMENT_PROPOSAL",
            status: "PROPOSED",
            observation: {
                area:
                    learningSignal?.signal
                        ?.category,
                signal:
                    learningSignal?.signal
                        ?.signal
            },
            recommendation:
                "Review recurring learning area and evaluate improvement opportunity",
            approval:
                "FOUNDER_REQUIRED"
        };
    }
}