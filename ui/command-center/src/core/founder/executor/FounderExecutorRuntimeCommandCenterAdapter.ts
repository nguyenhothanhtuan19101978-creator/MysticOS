export interface FounderExecutorCommandCenterState {

    surfaceId: string;

    commandId: string;

    runtimeState: string;

    available: boolean;

    timestamp: number;

}



export class FounderExecutorRuntimeCommandCenterAdapter {



    private static states:
        FounderExecutorCommandCenterState[] = [];



    static project(

        commandId: string,

        runtimeState: string

    ): FounderExecutorCommandCenterState {



        const state:
            FounderExecutorCommandCenterState = {


            surfaceId:
                crypto.randomUUID(),


            commandId,


            runtimeState,


            available:
                true,


            timestamp:
                Date.now()

        };



        this.states.push(state);


        return state;

    }



    static list():

        FounderExecutorCommandCenterState[] {


        return [
            ...this.states
        ];

    }

}
