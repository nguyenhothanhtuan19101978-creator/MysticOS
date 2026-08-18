import type {
    ArchitectureBaseline
}
from "./ArchitectureBaseline";


import type {
    ComponentRealityGraph
}
from "../component-graph/ComponentRealityGraph";


import type {
    ArchitectureViolation
}
from "./ArchitectureViolation";



export class ArchitectureDriftDetector {



    constructor(
        private baseline:
            ArchitectureBaseline
    ){}




    detect(
        graph:
            ComponentRealityGraph
    ):ArchitectureViolation[] {



        const violations:
            ArchitectureViolation[] = [];



        for(
            const rule
            of this.baseline.rules
        ){



            const invalidEdge =
                graph.edges.find(

                    edge =>

                        edge.from
                        ===
                        rule.expectedParent

                        &&

                        edge.to
                        ===
                        rule.forbiddenChild

                );



            if(invalidEdge){


                violations.push({


                    ruleId:
                        rule.id,


                    message:
                        rule.description,


                    severity:
                        "HIGH",


                    detected:
                        true


                });


            }


        }



        return violations;


    }



}