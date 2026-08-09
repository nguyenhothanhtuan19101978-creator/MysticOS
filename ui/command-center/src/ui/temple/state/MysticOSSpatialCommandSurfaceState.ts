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
    templeIntelligence
} from "../intelligence/defaultIntelligence";


import {
    governance
} from "../governance/defaultGovernance";


import {
    SpatialRuntimeAdapter
} from "../runtime/SpatialRuntimeAdapter";


const spatialRuntimeAdapter =
    new SpatialRuntimeAdapter();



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

        spatialRuntimeAdapter.getAll().map(

            item => ({

                roomId:
                    item.roomId,

                status:
                    item.status,

                activity:
                    item.activity,

                lastSync:
                    item.lastSync

            })

        ),



    intelligence:

        templeIntelligence.getAll(),



    governance:

    {

        status:
            governance.status,


        authority:
            governance.authority,


        policyCount:
            governance.policyCount,


        timestamp:
            governance.timestamp

    }


};