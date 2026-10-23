import type {

    GovernanceViolationRecord

}
from "./GovernanceViolationTypes";




class GovernanceViolationDetector {



    private records:

    GovernanceViolationRecord[] = [];





    detect(

        violation:GovernanceViolationRecord

    ) {


        this.records.push(

            violation

        );


        return violation;


    }





    list():

    GovernanceViolationRecord[] {


        return [

            ...this.records

        ];


    }



}





export const governanceViolationDetector =

    new GovernanceViolationDetector();
