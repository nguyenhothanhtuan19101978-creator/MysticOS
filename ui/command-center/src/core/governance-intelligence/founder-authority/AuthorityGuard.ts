import type {

    FounderPermission

}

from "./FounderPermission";





export class AuthorityGuard {



    check(

        level:number,

        required:number

    ):

    FounderPermission {



        const allowed =

            level >= required;



        return {


            permissionId:

                crypto.randomUUID(),


            action:

                "authority_check",


            allowed,


            authorityLevel:

                level,


            timestamp:

                Date.now()


        };


    }


}





export const authorityGuard =

    new AuthorityGuard();

