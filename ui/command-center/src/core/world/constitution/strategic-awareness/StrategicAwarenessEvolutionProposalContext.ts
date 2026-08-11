export interface StrategicAwarenessEvolutionProposalContext {

    executionId:
        string;

    executionStatus:
        "PROPOSED" | "REJECTED";

    proposalEvidence:
        string[];

    evolutionIntent:
        string;


    /**
     * Governance intelligence compatibility
     */
    confidence?:
        number;


    /**
     * Runtime feedback lineage
     */
    feedbackId?:
        string;

}