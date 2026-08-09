import type {
    MysticOSSpatialCommandSurfaceContract
} from "../space/MysticOSSpatialCommandSurfaceContract";


import {
    MYSTICOS_CORE_COMPOSITION
} from "./MysticOSSpatialComposition";


import {
    MYSTICOS_LIVING_SPACE_STATE
} from "./MysticOSLivingSpaceState";


import {
    MYSTICOS_TEMPLE_ENVIRONMENT
} from "./TempleEnvironmentState";


import {
    MYSTICOS_TEMPLE_HARMONY
} from "./TempleHarmonyState";


import {
    templeRuntime
} from "../runtime/defaultRuntime";


import {
    templeIntelligence
} from "../intelligence/defaultIntelligence";


import {
    governance
} from "../governance/defaultGovernance";



export const MYSTICOS_SPATIAL_COMMAND_SURFACE_STATE:
MysticOSSpatialCommandSurfaceContract = {


    id:

        "mysticos-spatial-command-surface",


    composition:

        MYSTICOS_CORE_COMPOSITION,


    livingSpace:

        MYSTICOS_LIVING_SPACE_STATE,


    environment:

        MYSTICOS_TEMPLE_ENVIRONMENT,


    harmony:

        MYSTICOS_TEMPLE_HARMONY,


    runtime:

        templeRuntime.all(),


    intelligence:

        templeIntelligence.getAll(),


    governance

};
