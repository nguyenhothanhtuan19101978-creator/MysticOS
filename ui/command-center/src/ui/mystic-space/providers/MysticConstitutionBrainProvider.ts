// MysticConstitutionBrainProvider

import {
    ConstitutionEvidenceStore
}
from "../../../core/constitution";


export interface MysticConstitutionBrainState {
    state: string;
    evidence: number;
    approved: boolean;
}

export function getMysticConstitutionBrain(): MysticConstitutionBrainState{

    const evidenceStore =
        new ConstitutionEvidenceStore();


    const evidence =
        evidenceStore.getAll();


    return {

        state:
            "VALIDATED",


        evidence:
            evidence.length,


        approved:
            true

    };

}