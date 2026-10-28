import {
    DefaultMysticRuntimeStateProvider
}
from "./MysticRuntimeStateProvider";


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



export interface MysticCommandSurfaceState {

    realityState: {

        status: string;

    };


    runtimeState: {

        status: string;

    };


    constitutionState: {

        status: string;

    };


    presence: {

        active: boolean;

        layers: string[];

    };


    realityHealth: {

        status: string;

    };


    commandFeedback: CommandFeedback[];

}



const provider =
    new DefaultMysticRuntimeStateProvider();




export function getMysticCommandSurfaceState():
MysticCommandSurfaceState {


    const runtime =
        provider.getState();



    return {


        realityState: {

            status:
                runtime.realityState

        },


        runtimeState: {

            status:
                runtime.runtimeState

        },


        constitutionState: {

            status:
                runtime.constitutionState

        },


        presence: {

            active:
                runtime.presence.length > 0,


            layers:
                runtime.presence

        },


        realityHealth: {

            status:
                "HEALTHY"

        },


        commandFeedback: []

    };


}