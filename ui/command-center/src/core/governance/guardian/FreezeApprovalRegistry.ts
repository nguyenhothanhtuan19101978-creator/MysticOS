import type {

    FreezeApprovalRequest

}
from "./FreezeApprovalTypes";




class FreezeApprovalRegistry {



    private requests:

    Map<string, FreezeApprovalRequest> =

        new Map();





    register(

        request:FreezeApprovalRequest

    ){

        this.requests.set(

            request.id,

            request

        );


        return request;

    }





    get(

        id:string

    ){

        return this.requests.get(

            id

        );

    }





    decide(

        id:string,

        decision:FreezeApprovalRequest["decision"],

        reason:string

    ){


        const request =

            this.requests.get(

                id

            );



        if(!request){

            return undefined;

        }



        request.decision = decision;

        request.reason = reason;

        request.decidedAt =

            Date.now();



        return request;

    }





    list(){

        return Array.from(

            this.requests.values()

        );

    }


}




export const freezeApprovalRegistry =

    new FreezeApprovalRegistry();
