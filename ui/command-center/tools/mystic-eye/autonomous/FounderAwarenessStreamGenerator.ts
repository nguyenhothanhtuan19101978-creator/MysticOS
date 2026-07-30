/**
 * Mystic Eye Founder Awareness Stream Generator
 *
 * MXA-EYE-007.A.4
 */


import {
 FounderAwarenessStream
}
from "./FounderAwarenessStream";



export class FounderAwarenessStreamGenerator {



    generate(
        warning:any
    ){



        const result:
        FounderAwarenessStream = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "AWARENESS_STREAM",



            awareness:
                {


                    level:
                        warning.warning?.severity ?? "NORMAL",


                    area:
                        warning.warning?.area ?? "GENERAL",


                    message:
                        warning.warning?.reason 
                        ??
                        "No critical awareness"



                },



            authority:
                "FOUNDER_REVIEW"



        };



        return result;


    }



}
