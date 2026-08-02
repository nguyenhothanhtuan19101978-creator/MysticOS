/**
 * MysticOS Constitution Kernel
 *
 * Constitutional decision engine.
 *
 * Uses PermissionBoundary
 * for authority enforcement.
 */


import type {

    ConstitutionRequest,

    ConstitutionDecision

} from "./ConstitutionTypes";


import {

    PermissionBoundary

} from "./PermissionBoundary";



export class ConstitutionKernel {


    private boundary:
        PermissionBoundary;



    constructor(){

        this.boundary =
            new PermissionBoundary();

    }



    evaluate(

        request:ConstitutionRequest

    ):ConstitutionDecision {



        const permitted =
            this.boundary.check(request);



        if(!permitted){

            return {

                allowed:false,

                reason:
                "Permission boundary violation",

                ruleId:
                "AUTHORITY-BOUNDARY"

            };

        }



        return {

            allowed:true,

            reason:
            "Approved by Constitution Kernel"

        };


    }


}
