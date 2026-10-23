import type {
    ComponentRealityGraph
}
from "./ComponentRealityGraph";



export class ComponentRelationshipScanner {


scan(
    file:string,
    source:string
):ComponentRealityGraph{


    const nodes=[];

    const edges=[];



    const componentMatch =
        source.match(
            /export function\s+(\w+)/
        );



    if(componentMatch){


        nodes.push({

            name:
            componentMatch[1],


            file,


            type:
            "COMPONENT"


        });


    }



    const jsxMatches =
        [
            ...source.matchAll(
                /<(\w+)/g
            )
        ];



    jsxMatches.forEach(
        match=>{


            nodes.push({

                name:
                match[1],


                file,


                type:
                match[1]
                ===
                "Canvas"

                ?
                "RUNTIME"

                :
                "UI"


            });


            edges.push({

                from:
                componentMatch?.[1]
                ??
                "unknown",


                to:
                match[1],


                relationship:
                "RENDERS"


            });


        }
    );



    return {

        nodes,

        edges

    };


}


}