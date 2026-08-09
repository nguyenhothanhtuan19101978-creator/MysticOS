import type {

    FounderIntentContract

}
from "../contracts/FounderIntentContract";



export function resolveFounderIntent(

    focused:boolean

):FounderIntentContract{


    if(focused){


        return {


            intent:"FOCUS",


            timestamp:

                Date.now(),


            source:"TEMPLE"


        };


    }



    return {


        intent:"OBSERVE",


        timestamp:

            Date.now(),


        source:"TEMPLE"


    };


}