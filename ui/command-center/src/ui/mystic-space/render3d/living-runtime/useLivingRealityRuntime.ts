import {
    useRef,
    useState
} from "react";


import {
    AutonomousWorldOrchestrator
} from "../orchestration/AutonomousWorldOrchestrator";


import {
    useAutonomousWorldLoop
} from "../orchestration/useAutonomousWorldLoop";


export interface LivingRealityRuntimeState {

    running: boolean;

    cycle: number;

    intelligence: number;

    temporal: number;

}


export function useLivingRealityRuntime(){

    const orchestratorRef =
        useRef<AutonomousWorldOrchestrator | null>(null);


    if(!orchestratorRef.current){

        orchestratorRef.current =
            new AutonomousWorldOrchestrator();

    }


    const [
        state,
        setState
    ] =
        useState<LivingRealityRuntimeState>(
            orchestratorRef.current.getState()
        );


    useAutonomousWorldLoop(()=>{

        const orchestrator =
            orchestratorRef.current;

        if(!orchestrator){

            return;

        }


        orchestrator.tick();


        setState(
            orchestrator.getState()
        );

    });


    return state;

}
