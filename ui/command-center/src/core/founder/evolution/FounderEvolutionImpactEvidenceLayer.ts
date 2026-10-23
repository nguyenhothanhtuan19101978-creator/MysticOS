export type FounderEvolutionImpactType =
    | "ARCHITECTURE_CHANGE"
    | "CAPABILITY_GROWTH"
    | "GOVERNANCE_UPDATE"
    | "CONTINUITY_EVENT";


export interface FounderEvolutionImpactEvidence {

    id: string;

    evolutionIntentId: string;

    impactType:
        FounderEvolutionImpactType;

    description: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEvolutionImpactEvidenceLayer {


    private readonly evidence:
        FounderEvolutionImpactEvidence[] = [];


    record(
        item:
            FounderEvolutionImpactEvidence
    ):
        FounderEvolutionImpactEvidence {

        this.evidence.push(item);

        return item;
    }


    getEvidence():
        FounderEvolutionImpactEvidence[] {

        return [
            ...this.evidence
        ];
    }


    findByIntent(
        evolutionIntentId: string
    ):
        FounderEvolutionImpactEvidence[] {


        return this.evidence.filter(
            item =>
                item.evolutionIntentId ===
                evolutionIntentId
        );
    }
}