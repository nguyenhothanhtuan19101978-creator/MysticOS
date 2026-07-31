import type {

    EmergencyFreezeProposal

}
from "./EmergencyFreezeTypes";




class EmergencyFreezeRegistry {



    private proposals:

    Map<string, EmergencyFreezeProposal> =

        new Map();





    register(

        proposal:EmergencyFreezeProposal

    ){


        this.proposals.set(

            proposal.id,

            proposal

        );


        return proposal;


    }





    get(

        id:string

    ){


        return this.proposals.get(

            id

        );


    }





    list(){


        return Array.from(

            this.proposals.values()

        );


    }





    updateStatus(

        id:string,

        status:EmergencyFreezeProposal["status"]

    ){


        const proposal =

            this.proposals.get(

                id

            );



        if(!proposal){

            return undefined;

        }



        proposal.status = status;



        proposal.reviewedAt =

            Date.now();



        return proposal;


    }



}





export const emergencyFreezeRegistry =

    new EmergencyFreezeRegistry();
