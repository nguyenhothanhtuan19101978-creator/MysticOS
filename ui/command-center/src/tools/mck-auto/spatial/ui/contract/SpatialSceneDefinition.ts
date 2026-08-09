import type { SpatialComponent } from "./SpatialComponent";


export interface SpatialSceneDefinition {


    id: string;


    name: string;


    components:
        SpatialComponent[];


    createdAt:
        number;

}