// src/core/kernel/EventBus.ts


type Listener = (
    payload?: unknown
)=>void;





export class EventBus {



    private listeners:
        Map<string, Set<Listener>> =
        new Map();







    on(
        event:string,
        listener:Listener
    ):()=>void {



        if(
            !this.listeners.has(event)
        ){

            this.listeners.set(
                event,
                new Set()
            );

        }




        const handlers =
            this.listeners.get(event)!;




        handlers.add(
            listener
        );





        return ()=>{


            this.off(
                event,
                listener
            );


        };


    }








    off(
        event:string,
        listener:Listener
    ):void {



        const handlers =
            this.listeners.get(event);



        if(!handlers){

            return;

        }



        handlers.delete(
            listener
        );




        if(
            handlers.size === 0
        ){

            this.listeners.delete(
                event
            );

        }


    }








    async emit(
        event:string,
        payload?:unknown
    ):Promise<void>{



        const handlers =
            this.listeners.get(event);



        if(!handlers){

            return;

        }




        for(
            const handler
            of handlers
        ){

            handler(
                payload
            );

        }



    }



}






/**
 * Global EventBus Instance
 *
 * Compatibility Layer
 *
 * MIA-002.3.3
 */
export const eventBus =
    new EventBus();