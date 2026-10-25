import type {
    SpatialContextView
}
from "./SpatialContextView";


import type {
    SpatialContextMarker
}
from "./SpatialContextMarker";


import type {
    SpatialVisualizationModel
}
from "./SpatialVisualizationModel";


export class SpatialContextVisualizationEngine {


    create(

        view:
            SpatialContextView,

        markers:
            SpatialContextMarker[]

    ): SpatialVisualizationModel {


        return {


            view,


            markers


        };


    }


}