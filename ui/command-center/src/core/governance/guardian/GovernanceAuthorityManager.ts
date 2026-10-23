import type {

    GovernanceAuthorityState,

    GovernanceAuthorityLevel

}
from "./GovernanceAuthorityState";




class GovernanceAuthorityManager {



    private states:

    Map<string, GovernanceAuthorityState> =

        new Map();





    get(

        actor:string

    ):


    GovernanceAuthorityState {



        return (

            this.states.get(actor)

            ??

            {

                actor,

                level:"NORMAL",

                reason:"Default authority state",

                evidenceIds:[],

                updatedAt:Date.now()

            }

        );


    }





    update(

        actor:string,

        level:GovernanceAuthorityLevel,

        reason:string,

        evidenceIds:string[] = []

    ){


        const state:GovernanceAuthorityState = {


            actor,

            level,

            reason,

            evidenceIds,

            updatedAt:Date.now()


        };



        this.states.set(

            actor,

            state

        );



        return state;


    }



}





export const governanceAuthorityManager =

    new GovernanceAuthorityManager();
