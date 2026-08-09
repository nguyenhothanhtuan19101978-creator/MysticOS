import type {
    MysticOSSpatialCompositionContract
} from "../contracts/MysticOSSpatialCompositionContract";


import type {
    MysticOSLivingSpaceSurfaceContract
} from "../contracts/MysticOSLivingSpaceSurfaceContract";


import type {
    TempleEnvironmentContract
} from "../contracts/TempleEnvironmentContract";


import type {
    TempleHarmonyContract
} from "../contracts/TempleHarmonyContract";


import type {
    TempleRuntimeState
} from "../runtime/TempleRuntimeState";


import type {
    IntelligenceRoom
} from "../intelligence/IntelligenceRoom";


import type {
    MysticOSSpatialAwarenessContract
} from "../contracts/MysticOSSpatialAwarenessContract";



export interface MysticOSSpatialCommandSurfaceContract {


    id:
        string;



    composition:
        MysticOSSpatialCompositionContract;



    livingSpace:
        MysticOSLivingSpaceSurfaceContract;



    environment:
        TempleEnvironmentContract;



    harmony:
        TempleHarmonyContract;



    runtime:
        TempleRuntimeState[];



    intelligence:
        IntelligenceRoom[];



    governance:
        Record<string, unknown>;



    awareness:
        MysticOSSpatialAwarenessContract;

}