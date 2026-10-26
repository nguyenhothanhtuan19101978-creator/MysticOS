/**
 * MCK-TEMPLE-REALITY-BRIDGE-001
 *
 * Temple Reality Projection
 *
 * Converts Mystic Reality State
 * into Temple Living Reality data.
 */


import type {
    MysticRealityState
}
from "../../../core/intelligence/reality-foundation/state/MysticRealityState";



export interface TempleRealityProjection {


    templeIdentity:
    string;


    intelligencePresence:
    string;


    operationalState:
    string;


    memoryState:
    string;


    activeRealityEntities:
    string[];

}



export function createTempleRealityProjection(

    state:
    MysticRealityState

):
TempleRealityProjection {


    return {


        templeIdentity:
        state.civilization.identity,


        intelligencePresence:
        state.intelligence.activeModule,


        operationalState:
        state.operation.status,


        memoryState:
JSON.stringify(state.memory),


        activeRealityEntities:
        state.presence.entities

    };

}