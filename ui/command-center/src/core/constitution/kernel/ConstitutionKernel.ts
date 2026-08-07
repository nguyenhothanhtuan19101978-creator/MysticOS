import type {
    ConstitutionDecision,
    ConstitutionKernelContract
}
from "./ConstitutionKernelContract";



export class ConstitutionKernel

    implements ConstitutionKernelContract {



    public readonly id:

        string;



    public readonly version:

        string;



    public readonly authoritySource =

        "FOUNDER" as const;



    private readonly active:

        boolean = true;



    private readonly deniedActions:

        Set<string> = new Set([

            "MODIFY_FOUNDER_INTENT",

            "OVERRIDE_CONSTITUTION",

            "CREATE_UNAUTHORIZED_ENTITY"

        ]);



    constructor(

        id:

            string,

        version:

            string

    ) {


        this.id = id;


        this.version = version;

    }



    evaluate(

        action:

            string

    ):

        ConstitutionDecision {



        if (

            this.deniedActions.has(

                action

            )

        ) {


            return "DENY";

        }



        return "ALLOW";

    }



    isActive():

        boolean {


        return this.active;

    }

}