import type {

    MCKAgentRuntimeEvent

} from "./MCKAgentRuntimeEventContract";



export class MCKAgentRuntimeEventBus {



    private events:

        MCKAgentRuntimeEvent[] = [];





    emit(

        event:

            MCKAgentRuntimeEvent

    ):


        void {


        this.events.push(

            event

        );

    }





    getEvents():

        MCKAgentRuntimeEvent[] {


        return [

            ...this.events

        ];

    }





    latest():

        MCKAgentRuntimeEvent | undefined {


        return this.events[

            this.events.length - 1

        ];

    }

}