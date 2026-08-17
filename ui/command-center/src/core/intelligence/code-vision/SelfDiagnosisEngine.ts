import {

    DiagnosisFinding

}
from "./DiagnosisFinding";



export interface DiagnosisContext {


    realityLayer:number;


    templeLayer:number;


    canvasCount:number;


}




export class SelfDiagnosisEngine {



    diagnose(

        context:DiagnosisContext

    ):DiagnosisFinding[] {


        const findings:
        DiagnosisFinding[] = [];



        if(

            context.canvasCount > 1

        ){

            findings.push({

                id:
                "MULTIPLE-REALITY-CANVAS",


                title:
                "Multiple Reality Canvas",


                severity:
                "CRITICAL",


                observation:
                "More than one Reality renderer detected",


                cause:
                "Multiple WebGL runtime boundaries",


                recommendation:
                "Keep single MysticReality3DRenderer",


                confidence:
                0.95

            });

        }





        if(

            context.templeLayer >
            context.realityLayer

        ){


            findings.push({

                id:
                "REALITY-TEMPLE-OVERLAY",


                title:
                "Reality Layer Occlusion Risk",


                severity:
                "WARNING",


                observation:
                `
Reality layer ${context.realityLayer}
below Temple layer ${context.templeLayer}
                `,


                cause:
                "Temple surface may visually cover Reality",


                recommendation:
                "Adjust transparency or layer boundary",


                confidence:
                0.87


            });


        }




        return findings;


    }


}