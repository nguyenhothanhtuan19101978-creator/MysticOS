import type {

    ConstitutionEvidenceContract

}
from "./ConstitutionEvidenceContract";



export class ConstitutionEvidenceStore {



    private readonly evidence:

        ConstitutionEvidenceContract[] = [];



    record(

        item:

            ConstitutionEvidenceContract

    ):

        ConstitutionEvidenceContract {



        this.evidence.push(

            item

        );


        return item;

    }



    getAll():

        ConstitutionEvidenceContract[] {


        return [

            ...this.evidence

        ];

    }

}