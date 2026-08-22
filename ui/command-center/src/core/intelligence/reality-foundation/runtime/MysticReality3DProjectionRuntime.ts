/**
 * MCK-REALITY-3D-LIVING-CIVILIZATION-RUNTIME-001
 *
 * Living Civilization Runtime Binding
 *
 * Converts Reality State
 * into a Reality 3D projection.
 */


import type {
    MysticRealityState
}
from "../state/MysticRealityState";


import {
    createCivilizationVisualization
}
from "../visualization/MysticCivilizationVisualization";


export interface MysticReality3DProjection {


    civilization:
    string;


    intelligence:
    string;


    operation:
    string;


    environment:
    string;


    entities:
    string[];

}



export function createReality3DProjection(

    state:
    MysticRealityState

):
MysticReality3DProjection {


    const visualization =
    createCivilizationVisualization(
        state
    );



    return {


        civilization:
        visualization.title,


        intelligence:
        visualization.activeIntelligence,


        operation:
        visualization.operationalStatus,


        environment:
        visualization.world,


        entities:
        visualization.entities

    };

}