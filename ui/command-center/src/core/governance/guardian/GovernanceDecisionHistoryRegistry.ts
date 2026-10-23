import type {

    GovernanceDecisionHistory

}
from "./GovernanceDecisionHistoryTypes";




class GovernanceDecisionHistoryRegistry {



    private history:

    GovernanceDecisionHistory[] = [];





    record(

        entry:GovernanceDecisionHistory

    ){


        this.history.push(

            entry

        );


        return entry;


    }





    list(){

        return [

            ...this.history

        ];

    }



}





export const governanceDecisionHistoryRegistry =

    new GovernanceDecisionHistoryRegistry();
