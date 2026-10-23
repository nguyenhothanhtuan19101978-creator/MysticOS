import {
    FounderExecutorBootstrap
} from "../executor/FounderExecutorBootstrap";


import {
    FounderCouncilBootstrap
} from "../council/FounderCouncilBootstrap";


import {
    mysticEyeAwarenessRuntimeConnector
} from "../perception/startMysticEyeAwarenessRuntime";


let initialized = false;


export class FounderRuntimeBootstrap {


    static initialize(): void {


        if(initialized){

            return;

        }


        initialized = true;


        FounderExecutorBootstrap.initialize();


        const council =
            new FounderCouncilBootstrap();


        council.start();


        mysticEyeAwarenessRuntimeConnector.start();

    }

}