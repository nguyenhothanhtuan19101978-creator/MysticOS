import {
    CouncilRuntimeContext
} from "./CouncilRuntimeContext";


export interface CouncilRuntimeEvent {

    type: string;

    payload?: unknown;

    timestamp: number;

}



export class CouncilRuntimeBridge {


    private context:
        CouncilRuntimeContext;



    constructor(
        context: CouncilRuntimeContext
    ) {

        this.context = context;

    }



    receive(
        event: CouncilRuntimeEvent
    ) {


        this.context.update({

            runtimeStatus:
                event.type

        });


    }



    snapshot() {

        return this.context.get();

    }


}
