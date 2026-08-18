import type {
    ComponentRealityGraph
}
from "../component-graph/ComponentRealityGraph";


import type {
    ArchitectureGuardianReport
}
from "./ArchitectureGuardianReport";



export class AutonomousArchitectureGuardian {



    observe(
        graph:ComponentRealityGraph
    ):ArchitectureGuardianReport {



        const threats = [];



        const canvas =
            graph.nodes.find(

                node =>
                node.name === "Canvas"

            );



        const ui =
            graph.nodes.find(

                node =>
                node.type === "UI"

            );



        if(
            canvas &&
            ui
        ){


            threats.push({

                id:
                "MCK-EYE-GUARD-001",


                category:
                "BOUNDARY",


                description:
                "UI entered Reality runtime boundary",


                severity:
                "HIGH"


            });


        }



        const state =

            threats.length === 0

            ?

            "SAFE"

            :

            "WARNING";



        return {


            state,


            threats,


            healthScore:

                threats.length === 0

                ?

                100

                :

                70,



            generatedAt:

                new Date()
                .toISOString()



        };


    }



}