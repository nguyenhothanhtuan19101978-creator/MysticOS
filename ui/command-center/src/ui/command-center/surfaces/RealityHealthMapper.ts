export type RealityHealthStatus =

    | "HEALTHY"

    | "WARNING"

    | "CRITICAL";




export interface RealityHealthSignal {

    status:
        RealityHealthStatus;


    label:
        string;


    message:
        string;

}





export function mapRealityHealth(

    _realityState:string,

    runtimeState:string,

    constitutionState:string

):
RealityHealthSignal {



    if (

        constitutionState
            .includes("DENIED")

    ) {

        return {

            status:
                "CRITICAL",

            label:
                "CONSTITUTION",

            message:
                "Constitution boundary denied"

        };

    }



    if (

        runtimeState
            .includes("CONNECTED")

    ) {


        return {

            status:
                "HEALTHY",

            label:
                "RUNTIME",

            message:
                "Mystic runtime connected"

        };


    }



    return {


        status:
            "WARNING",


        label:
            "RUNTIME",


        message:
            "Runtime state unknown"


    };


}