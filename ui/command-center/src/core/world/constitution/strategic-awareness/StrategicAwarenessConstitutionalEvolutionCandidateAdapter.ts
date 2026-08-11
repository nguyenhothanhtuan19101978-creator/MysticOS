import type {
    StrategicAwarenessConstitutionalEvolutionCandidateContract
}
from "./StrategicAwarenessConstitutionalEvolutionCandidateContract";


import type {
    StrategicAwarenessConstitutionalEvolutionCandidateContext
}
from "./StrategicAwarenessConstitutionalEvolutionCandidateContext";


import type {
    StrategicAwarenessConstitutionalEvolutionCandidate
}
from "./StrategicAwarenessConstitutionalEvolutionCandidate";


export class StrategicAwarenessConstitutionalEvolutionCandidateAdapter
implements StrategicAwarenessConstitutionalEvolutionCandidateContract {


    createCandidate(
        context:
            StrategicAwarenessConstitutionalEvolutionCandidateContext
    ):
        StrategicAwarenessConstitutionalEvolutionCandidate {


        if (
            context.governanceStatus !== "APPROVED"
        ) {

            return {

                candidateId:
                    "blocked-candidate-001",

                status:
                    "BLOCKED",

                requiresConstitutionReview:
                    true

            };

        }


        return {

            candidateId:
                "constitutional-evolution-candidate-001",

            status:
                "CANDIDATE_CREATED",

            requiresConstitutionReview:
                true

        };

    }

}
