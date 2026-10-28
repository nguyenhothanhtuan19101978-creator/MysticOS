import {
    SpatialSceneComposer
}
from "../SpatialSceneComposer";


export function runSpatialSceneComposerTest():

boolean {


    const composer =
        new SpatialSceneComposer();


    const result =
        composer.compose(

            "scene-001",

            [

                {

                    id:
                        "region-command",

                    sceneId:
                        "scene-001",

                    name:
                        "Command Region",

                    purpose:
                        "Founder view",

                    objects:
                        [
                            "constitution-core"
                        ]

                }

            ]

        );


    return (

        result.regions.length === 1
        &&
        result.objects.length === 1

    );


}