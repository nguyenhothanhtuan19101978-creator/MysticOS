/**
 * MysticOS Architecture Intelligence
 *
 * RiskAnalyzer
 *
 * Detects architecture risks
 * from analysis evidence.
 */



import type { LayerViolation } from "./LayerValidator";

export interface RiskInput {


    files:number;


    imports:number;


    cycles:string[][];


    violations:LayerViolation[];


    hotspots:{
        file:string;
        incoming:number;
        outgoing:number;
        risk:string;
    }[];


}





export interface RiskItem {


    type:
        "CIRCULAR_DEPENDENCY"
        |
        "LAYER_VIOLATION"
        |
        "DEPENDENCY_HOTSPOT"
        |
        "HIGH_COMPLEXITY";



    severity:
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH"
        |
        "CRITICAL";



    description:string;



    affected?:string[];

}




export interface RiskAnalysisResult {


    level:
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH"
        |
        "CRITICAL";



    risks:RiskItem[];


    recommendations:string[];

}






export class RiskAnalyzer {





    static analyze(
        input:RiskInput
    ):
    RiskAnalysisResult {



        const risks:RiskItem[] =
            [];





        const recommendations:string[] =
            [];






        // =========================
        // Circular Dependency Risk
        // =========================


        if(
            input.cycles.length > 0
        ){


            risks.push({

                type:
                "CIRCULAR_DEPENDENCY",


                severity:
                "CRITICAL",


                description:
                "Circular dependency detected in architecture.",



                affected:
                input.cycles
                    .flat()

            });



            recommendations.push(
                "Remove circular dependencies by introducing abstraction boundaries."
            );


        }







        // =========================
        // Layer Violation Risk
        // =========================


        if(
            input.violations.length > 0
        ){


            risks.push({

                type:
                "LAYER_VIOLATION",


                severity:
                "HIGH",


                description:
                "Architecture layer boundary violations detected.",



                affected:
                input.violations.map(
                    v =>
                    `${v.from} -> ${v.to}`
                )

            });



            recommendations.push(
                "Review dependency direction and restore layer isolation."
            );


        }







        // =========================
        // Hotspot Detection
        // =========================


        for(
            const hotspot of input.hotspots
        ){


            if(
                hotspot.risk === "HIGH"
            ){


                risks.push({

                    type:
                    "DEPENDENCY_HOTSPOT",


                    severity:
                    "MEDIUM",


                    description:
                    "High dependency concentration detected.",



                    affected:
                    [
                        hotspot.file
                    ]

                });



                recommendations.push(
                    `Review hotspot module: ${hotspot.file}`
                );


            }


        }







        // =========================
        // Complexity Risk
        // =========================


        const averageImports =
            input.files === 0
            ?
            0
            :
            input.imports /
            input.files;





        if(
            averageImports > 15
        ){


            risks.push({

                type:
                "HIGH_COMPLEXITY",


                severity:
                "MEDIUM",


                description:
                "Average dependency density is high."

            });



            recommendations.push(
                "Consider splitting large responsibility modules."
            );


        }








        return {


            level:
            this.calculateLevel(
                risks
            ),



            risks,



            recommendations


        };


    }







    private static calculateLevel(
        risks:RiskItem[]
    ):


    RiskAnalysisResult["level"] {



        if(
            risks.some(
                r =>
                r.severity === "CRITICAL"
            )
        ){

            return "CRITICAL";

        }




        if(
            risks.some(
                r =>
                r.severity === "HIGH"
            )
        ){

            return "HIGH";

        }




        if(
            risks.length > 0
        ){

            return "MEDIUM";

        }



        return "LOW";


    }



}