import type {
    RealityHealthStatus
}
from "./RealityHealthMapper";



export interface RealityHealthVisualState {


    status:
        RealityHealthStatus;


    className:
        string;


    icon:
        string;


}




export function mapRealityHealthVisual(

    status:
        RealityHealthStatus

):
RealityHealthVisualState {



    switch(status) {



        case "HEALTHY":

            return {

                status,

                className:
                    "reality-health healthy",

                icon:
                    "🟢"

            };





        case "WARNING":

            return {

                status,

                className:
                    "reality-health warning",

                icon:
                    "🟡"

            };





        case "CRITICAL":

            return {

                status,

                className:
                    "reality-health critical",

                icon:
                    "🔴"

            };





        default:

            return {

                status:
                    "WARNING",

                className:
                    "reality-health warning",

                icon:
                    "🟡"

            };

    }

}