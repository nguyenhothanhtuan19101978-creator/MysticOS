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
    IntelligenceProfile
} from "../intelligence/IntelligenceProfile";

export interface MysticOSSpatialCommandSurfaceContract {

    id: string;

    composition:
        MysticOSSpatialCompositionContract;

    livingSpace:
        MysticOSLivingSpaceSurfaceContract;

    environment:
        TempleEnvironmentContract;

    harmony:
        TempleHarmonyContract;

    runtime:
        TempleRuntimeState;

    intelligence:
        IntelligenceProfile;

    governance:
        "ACTIVE"
        | "INACTIVE";
}
