import {

    SelfDiagnosisEngine

}
from "./SelfDiagnosisEngine";



export function runMysticEyesDiagnosis(){



    const engine =
        new SelfDiagnosisEngine();



    return engine.diagnose({

        realityLayer:0,

        templeLayer:20,

        canvasCount:1

    });


}