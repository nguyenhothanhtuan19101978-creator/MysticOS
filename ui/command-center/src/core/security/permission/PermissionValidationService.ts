import type {

    PermissionRequest,

    PermissionResult

}
from "./PermissionTypes";




export class PermissionValidationService {



    validate(

        request:PermissionRequest

    ):PermissionResult {



        let allowed = false;


        let reason =

            "Permission denied";





        if(

            request.identityId &&

            request.resource &&

            request.action

        ){

            allowed = true;


            reason =

                "Permission validation passed";

        }





        return {


            allowed,


            reason,


            timestamp:

                Date.now()


        };


    }


}





export const permissionValidationService =

    new PermissionValidationService();
