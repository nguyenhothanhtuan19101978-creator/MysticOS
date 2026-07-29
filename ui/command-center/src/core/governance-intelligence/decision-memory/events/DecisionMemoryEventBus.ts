import type {
    DecisionMemoryEvent
} from "./DecisionMemoryEvent";



type DecisionMemoryListener =
    (
        event: DecisionMemoryEvent
    ) => void;




export class DecisionMemoryEventBus {



    private listeners:
        DecisionMemoryListener[];



    constructor(){

        this.listeners = [];

    }




    subscribe(
        listener: DecisionMemoryListener
    ): void {


        this.listeners.push(
            listener
        );

    }





    publish(
        event: DecisionMemoryEvent
    ): void {


        this.listeners.forEach(
            listener =>
            {

                listener(
                    event
                );

            }
        );

    }



    clear(): void {


        this.listeners = [];

    }


}



export const decisionMemoryEventBus =
    new DecisionMemoryEventBus();

