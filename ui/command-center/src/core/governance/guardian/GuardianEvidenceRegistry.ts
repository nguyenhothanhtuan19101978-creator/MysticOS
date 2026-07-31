import type {

    GuardianEvidence

}
from "./GuardianEvidenceTypes";




class GuardianEvidenceRegistry {



    private records:

    GuardianEvidence[] = [];





    register(

        evidence:GuardianEvidence

    ):GuardianEvidence {


        this.records.push(

            evidence

        );


        return evidence;


    }





    list():

    GuardianEvidence[] {


        return [

            ...this.records

        ];


    }





    find(

        id:string

    ) {


        return this.records.find(

            item =>

            item.id === id

        );


    }



}





export const guardianEvidenceRegistry =

    new GuardianEvidenceRegistry();
