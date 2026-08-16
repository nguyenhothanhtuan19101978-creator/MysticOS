import {
    DefaultConstitutionRuntimeBridge
}
from "./ConstitutionRuntimeBridge";



export interface TempleRuntimeState {

    realityState: string;

    runtimeState: string;

    constitutionState: string;

    presence: string[];

}



export interface TempleRuntimeStateSource {

    readState():
        TempleRuntimeState;

}



const constitutionBridge =
    new DefaultConstitutionRuntimeBridge();



export class DefaultTempleRuntimeStateSource
implements TempleRuntimeStateSource {


    readState():
    TempleRuntimeState {


        const constitution =
            constitutionBridge.getState();



        return {


            realityState:

                "TEMPLE_ACTIVE",



            runtimeState:

                "TEMPLE_RUNTIME_CONNECTED",



            constitutionState:

                constitution.state,



            presence: [

                "Temple Core",

                "Founder Presence",

                "Intelligence Layer"

            ]


        };


    }


}