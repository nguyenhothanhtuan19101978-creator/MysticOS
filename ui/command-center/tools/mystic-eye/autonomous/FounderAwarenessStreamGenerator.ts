import {
    FounderAwarenessStream
}
from "./FounderAwarenessStream";


interface WarningInput {

    warning?: {

        severity?: string;

        area?: string;

        reason?: string;

    };

}


export class FounderAwarenessStreamGenerator {


    generate(
        warning: WarningInput
    ): FounderAwarenessStream {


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
                        warning.warning?.severity
                        ??
                        "NORMAL",


                    area:
                        warning.warning?.area
                        ??
                        "GENERAL",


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