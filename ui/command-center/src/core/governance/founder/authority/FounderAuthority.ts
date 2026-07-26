/**
 * MysticOS Founder Command Authority
 *
 * MCK-003.GOV.SEC.5.4
 *
 * Purpose:
 * - Validate Founder commands
 * - Enforce permissions
 * - Protect critical actions
 */


import type {
    FounderPermission
}
from "../FounderPermission";


import type {
    FounderCommand,
    AuthorityRequest
}
from "./AuthorityCommand";


import type {
    AuthorityAudit
}
from "./AuthorityAudit";







export class FounderAuthority {



    private permissions:
        FounderPermission[] = [];



    private audits:
        AuthorityAudit[] = [];








    constructor(

        permissions:
        FounderPermission[]

    ){


        this.permissions =
            permissions;


    }







    /**
     * Validate Founder command
     */
    authorize(

        request:AuthorityRequest

    ):boolean {



        const allowed =

            this.checkPermission(
                request.command
            );





        this.createAudit(

            request.command,

            allowed

        );





        return allowed;


    }








    /**
     * Permission mapping
     */
    private checkPermission(

        command:FounderCommand

    ):boolean {



        switch(command){


            case "UPDATE_PROFILE":

                return this.permissions.includes(
                    "VAULT_MANAGEMENT"
                );



            case "MODIFY_PERMISSION":

                return this.permissions.includes(
                    "SYSTEM_CONTROL"
                );



            case "EMERGENCY_LOCK":

                return this.permissions.includes(
                    "EMERGENCY_RECOVERY"
                );



            case "START_RECOVERY":

                return this.permissions.includes(
                    "EMERGENCY_RECOVERY"
                );



            case "GENESIS_RESTORE":

                return this.permissions.includes(
                    "GENESIS_ACCESS"
                );



            case "SYSTEM_SHUTDOWN":

                return this.permissions.includes(
                    "SYSTEM_CONTROL"
                );



            default:

                return false;


        }


    }








    getAudit(){

        return [

            ...this.audits

        ];

    }








    private createAudit(

        command:string,

        approved:boolean

    ){


        this.audits.push(

        {


            id:

                "authority-"

                +

                Date.now(),


            command,


            approved,


            timestamp:

                Date.now()


        }

        );


    }


}