import {

    FounderIdentityRuntime

} from "./identity/FounderIdentityRuntime";



export class FounderDomain {



    private identityRuntime =
        new FounderIdentityRuntime();




    establishFounderPresence(){


        return this.identityRuntime.createIdentity(

            "FOUNDER_PRIMARY",


            "Founder",


            [

                {

                    source:
                    "FOUNDER_DOMAIN",


                    timestamp:
                    Date.now(),


                    evidence:
                    {

                        type:
                        "ORIGIN_REFERENCE"

                    }

                }

            ]

        );

    }

}