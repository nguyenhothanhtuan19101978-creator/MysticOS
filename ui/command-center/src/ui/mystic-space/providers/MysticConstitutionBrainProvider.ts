// MysticConstitutionBrainProvider

import {
    ConstitutionEvidenceStore
}
from "../../../core/constitution";


export function getMysticConstitutionBrain(){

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