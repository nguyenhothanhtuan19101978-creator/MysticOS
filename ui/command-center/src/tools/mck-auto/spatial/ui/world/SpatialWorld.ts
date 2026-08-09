import type { SpatialSceneDefinition } from "../contract/SpatialSceneDefinition";


export interface SpatialWorld {

    id: string;

    name: string;

    scenes:
        SpatialSceneDefinition[];

    activeScene:
        string | null;

}