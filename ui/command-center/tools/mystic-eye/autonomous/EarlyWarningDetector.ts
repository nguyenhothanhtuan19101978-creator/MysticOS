import {
    EarlyWarning
}
from "./EarlyWarning";


interface WarningSignal {

    health?: number;

}


export class EarlyWarningDetector {


    detect(
        signal: WarningSignal
    ): EarlyWarning {


        let warning:
            EarlyWarning["warning"] =
            null;


        if (
            signal.health !== undefined &&
            signal.health < 80
        ) {

            warning = {


                area:
                    "SYSTEM_HEALTH",


                severity:
                    signal.health < 60
                        ? "HIGH"
                        : "MEDIUM",


                reason:
                    "Runtime health below expected level"


            };

        }


        const result:
            EarlyWarning = {


            source:
                "MYSTIC_EYE",


            type:
                "EARLY_WARNING",


            warning,


            authority:
                "PERCEPTION_ONLY"


        };


        return result;


    }


}