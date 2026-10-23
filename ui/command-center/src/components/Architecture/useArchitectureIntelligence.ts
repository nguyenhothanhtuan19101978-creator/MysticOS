/**
 * MysticOS Architecture Intelligence
 *
 * Runtime Architecture Hook
 *
 * MCK-019.C.6.6.2.3
 */


import {
    useState
} from "react";


import {
    ArchitectureBridge
} from "../../core/ai/architecture";


import type {
    ArchitectureState
} from "../../core/ai/architecture";







const bridge =
    new ArchitectureBridge();







export function useArchitectureIntelligence(){



    const [
        state,
        setState
    ] =
    useState<ArchitectureState | null>(
        bridge.getState()
    );







    function publish(
        architectureState:ArchitectureState
    ){


        bridge.publish(
            architectureState
        );



        setState(
            architectureState
        );


    }








    return {


        state,


        publish


    };


}