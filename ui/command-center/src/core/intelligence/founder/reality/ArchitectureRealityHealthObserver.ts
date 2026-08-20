import type { ArchitectureRealitySignal } from "./ArchitectureRealitySignal";


import type { ArchitectureRealityReport } from "./ArchitectureRealityReport";



export interface RuntimeRealitySnapshot {


    rootMounted?:boolean;


    blankScreen?:boolean;


    component?:string;


    visibleLayers?:number;


    expectedLayers?:number;


    errors?:string[];
}




export class ArchitectureRealityHealthObserver {



    observe(
        runtime:RuntimeRealitySnapshot
    ):
    ArchitectureRealityReport {


        const signals:
        ArchitectureRealitySignal[] = [];



        /*
            ROOT CHECK
        */

        if(runtime.rootMounted === false){


            signals.push({

                id:
                "ARCH-ROOT-001",

                category:
                "RUNTIME",

                severity:
                "CRITICAL",

                component:
                "ApplicationRoot",

                message:
                "Application root is not mounted",

                recommendation:
                "Inspect React bootstrap and runtime initialization",

                timestamp:
                Date.now()

            });
        }



        /*
            BLANK SCREEN CHECK
        */


        if(runtime.blankScreen){


            signals.push({

                id:
                "ARCH-UI-001",

                category:
                "UI_RENDER",

                severity:
                "CRITICAL",

                component:
                runtime.component ??
                "Unknown",

                message:
                "UI surface rendered empty",

                recommendation:
                "Inspect component tree, providers, CSS visibility, z-index and layout boundary",

                timestamp:
                Date.now()

            });
        }




        /*
            LAYER INTEGRITY CHECK
        */


        if(
            runtime.visibleLayers !== undefined &&
            runtime.expectedLayers !== undefined &&
            runtime.visibleLayers <
            runtime.expectedLayers
        ){


            signals.push({

                id:
                "ARCH-LAYER-001",

                category:
                "ARCHITECTURE",

                severity:
                "WARNING",

                component:
                runtime.component ??
                "Unknown",

                message:
                "Architecture reality layers missing",

                recommendation:
                "Inspect composition boundary and rendering hierarchy",

                timestamp:
                Date.now()

            });
        }





        const healthScore =
            Math.max(
                0,
                100 -
                (
                    signals.length * 20
                )
            );



        return {


            healthScore,


            healthy:
            signals.length === 0,


            signals,


            generatedAt:
            Date.now()

        };
    }
}