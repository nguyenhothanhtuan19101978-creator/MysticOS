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



export class DefaultTempleRuntimeStateSource
implements TempleRuntimeStateSource {


    readState():
        TempleRuntimeState {

        return {

            realityState:
                "TEMPLE_ACTIVE",


            runtimeState:
                "TEMPLE_RUNTIME_CONNECTED",


            constitutionState:
                "CONSTITUTION_VALID",


            presence: [

                "Temple Core",

                "Founder Presence",

                "Intelligence Layer"

            ]

        };

    }

}