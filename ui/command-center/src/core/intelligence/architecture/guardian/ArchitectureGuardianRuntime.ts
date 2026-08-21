import {
    ArchitectureCapabilityRegistry
}
from "../registry/ArchitectureCapabilityRegistry";


export interface GuardianRequest {

    capability:string;

    intent:
    | "create"
    | "extend"
    | "modify";

    requester?:string;

}


export interface GuardianDecision {

    allowed:boolean;

    action:
    | "CREATE"
    | "EXTEND"
    | "BLOCK";


    reason:string;

    existing?:string[];

}



export class ArchitectureGuardianRuntime {


    constructor(
        private registry:
        ArchitectureCapabilityRegistry
    ){}



    evaluate(
        request:GuardianRequest
    ):GuardianDecision{


        const existing =
            this.registry.search(
                request.capability
            );


        if(existing.length>0){


            return {

                allowed:true,

                action:
                "EXTEND",

                reason:
                "Existing capability detected. Extension preferred.",

                existing

            };

        }



        return {

            allowed:true,

            action:
            "CREATE",

            reason:
            "No existing capability detected."

        };


    }


}