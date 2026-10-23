import type {
    SpatialSceneComposition
}
from "./SpatialSceneComposition";


import type {
    SpatialRegion
}
from "./SpatialRegion";


export class SpatialSceneComposer {


    compose(
        sceneId: string,
        regions: SpatialRegion[]
    ): SpatialSceneComposition {


        return {


            sceneId,


            regions:
                regions.map(
                    region => region.id
                ),


            objects:
                regions.flatMap(
                    region => region.objects
                ),


            relationships:
                [],


            compositionVersion:
                1


        };


    }


}