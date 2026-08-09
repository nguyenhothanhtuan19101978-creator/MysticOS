import {
    SpatialRelationshipEngine
}
from "../SpatialRelationshipEngine";


export function runSpatialRelationshipEngineTest():

boolean {


    const engine =
        new SpatialRelationshipEngine();



    const result =
        engine.build(

            [

                {

                    id:
                        "constitution",

                    sceneId:
                        "command-center",

                    name:
                        "Constitution Core",

                    type:
                        "CORE"

                },


                {

                    id:
                        "surface",

                    sceneId:
                        "command-center",

                    name:
                        "Command Surface",

                    type:
                        "VIEW"

                }

            ],


            [

                {

                    sourceObjectId:
                        "constitution",

                    targetObjectId:
                        "surface",

                    relationshipType:
                        "CONNECTED"

                }

            ]

        );



    return (

        result.objects.length === 2
        &&
        result.relationships.length === 1

    );


}