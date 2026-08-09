import type {
    SpatialContextView
}
from "./SpatialContextView";


import type {
    SpatialContextMarker
}
from "./SpatialContextMarker";


export interface SpatialVisualizationModel {


    view:
        SpatialContextView;


    markers:
        SpatialContextMarker[];


}