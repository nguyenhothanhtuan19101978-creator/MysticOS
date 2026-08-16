export interface MysticRuntimeState {

    realityState: string;

    runtimeState: string;

    constitutionState: string;

    presence: string[];

}



export interface MysticRuntimeStateProvider {

    getState():
        MysticRuntimeState;

}



export class DefaultMysticRuntimeStateProvider
implements MysticRuntimeStateProvider {


    getState():
        MysticRuntimeState {

        return {

            realityState:
                "ACTIVE",

            runtimeState:
                "CONNECTED",

            constitutionState:
                "VALID",

            presence: [

                "Founder",

                "Intelligence Core",

                "Operation Agent"

            ]

        };

    }

}