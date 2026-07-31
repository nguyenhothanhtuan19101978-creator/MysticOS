import type {

    IdentityContext

}
from "./IdentityTypes";



import type {

    IdentityVerificationResult

}
from "./IdentityVerificationTypes";





export class IdentityVerificationService {



    verify(

        identity:IdentityContext

    ):IdentityVerificationResult {



        let status:

        IdentityVerificationResult["status"] =

            "UNKNOWN";



        let reason =

            "Identity not verified";





        if(

            identity.id &&

            identity.source &&

            identity.verified === true

        ){


            status = "VERIFIED";


            reason =

                "Identity verification passed";


        }

        else {


            status = "REJECTED";


            reason =

                "Identity verification failed";


        }





        return {


            identity,


            status,


            reason,


            timestamp:

                Date.now()


        };


    }


}





export const identityVerificationService =

    new IdentityVerificationService();
