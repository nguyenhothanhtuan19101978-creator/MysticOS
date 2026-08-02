/**
 * MysticOS Constitution Kernel
 *
 * Permission boundary enforcement.
 *
 * Protects authority limits.
 */


import type {

    ConstitutionRequest

} from "./ConstitutionTypes";



export class PermissionBoundary {


    check(

        request:ConstitutionRequest

    ):boolean {



        if(

            request.action ===
            "MODIFY_CONSTITUTION"

            &&

            request.actor.authority !==
            "FOUNDER"

        ){

            return false;

        }



        if(

            request.action ===
            "GRANT_PERMISSION"

            &&

            request.actor.authority ===
            "AGENT"

        ){

            return false;

        }



        return true;

    }


}
