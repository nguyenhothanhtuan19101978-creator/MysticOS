export type FounderSovereigntyLevel =
    | "ABSOLUTE";


export type FounderSovereigntyCapability =
    | "DEFINE_INTENT"
    | "DEFINE_VISION"
    | "REQUEST_CONSTITUTION_EVOLUTION"
    | "OBSERVE_SYSTEM_STATE";



export interface FounderSovereigntyKernel {


    founderId:

        string;



    sovereigntyLevel:

        FounderSovereigntyLevel;



    capabilities:

        FounderSovereigntyCapability[];



    createdAt:

        number;



}



export class FounderSovereigntyAuthority {


    private readonly kernel:

        FounderSovereigntyKernel;



    constructor(

        founderId:

            string

    ) {


        this.kernel = {


            founderId,


            sovereigntyLevel:

                "ABSOLUTE",



            capabilities: [


                "DEFINE_INTENT",


                "DEFINE_VISION",


                "REQUEST_CONSTITUTION_EVOLUTION",


                "OBSERVE_SYSTEM_STATE"


            ],



            createdAt:

                Date.now()


        };


    }



    getKernel():

        FounderSovereigntyKernel {


        return this.kernel;

    }



    hasCapability(

        capability:

            FounderSovereigntyCapability

    ):

        boolean {


        return this.kernel.capabilities.includes(

            capability

        );


    }


}