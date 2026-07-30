/**
 * Mystic Eye Awareness Mesh Builder
 *
 * MXA-EYE-012.A.3
 */


import {
 AwarenessIntelligenceMesh
}
from "./AwarenessIntelligenceMesh";



export class AwarenessMeshBuilder {



    build(
        map:any
    ){


        const nodes =
        Object.keys(map);



        let connections =
        0;



        nodes.forEach(
            node =>
            {

                connections +=
                map[node].length;

            }

        );



        const result:
        AwarenessIntelligenceMesh = {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_INTELLIGENCE_MESH",



            mesh:
                {

                    nodes:
                        nodes.length,


                    connections,


                    state:
                        connections > 0
                        ?
                        "CONNECTED"
                        :
                        "ISOLATED"

                },



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
