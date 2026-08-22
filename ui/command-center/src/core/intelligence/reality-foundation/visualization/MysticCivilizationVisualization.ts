/**
 * MCK-REALITY-3D-CIVILIZATION-ACTIVATION-001
 *
 * Civilization Visualization Contract
 *
 * Converts Reality State
 * into Reality 3D consumable model.
 */


import type {
    MysticRealityState
}
from "../state/MysticRealityState";



export interface CivilizationVisualization {


    title:
    string;


    world:
    string;


    activeIntelligence:
    string;


    operationalStatus:
    string;


    entities:
    string[];


}



export function createCivilizationVisualization(
    state: MysticRealityState
):
CivilizationVisualization {


    return {


        title:
        state.civilization.identity,


        world:
        state.environment.world,


        activeIntelligence:
        state.intelligence.activeModule,


        operationalStatus:
        state.operation.status,


        entities:
        state.presence.entities

    };

}