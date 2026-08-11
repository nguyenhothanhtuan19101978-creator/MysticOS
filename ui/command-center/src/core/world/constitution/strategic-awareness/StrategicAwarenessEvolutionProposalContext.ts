export interface StrategicAwarenessEvolutionProposalContext {

    executionId?:
        string;

    executionStatus?:
        "PROPOSED" | "REJECTED";

    proposalEvidence?:
        string[];

    evolutionIntent?:
        string;


    /**
     * Governance intelligence
     */
    confidence?:
        number;


    /**
     * Runtime feedback lineage
     */
    feedbackId?:
        string;


    /**
     * Self evolution learning lineage
     */
    learningSignal?:
        string;

}