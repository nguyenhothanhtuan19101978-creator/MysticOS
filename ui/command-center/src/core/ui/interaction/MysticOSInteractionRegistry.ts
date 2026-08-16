import type {
    MysticOSInteractionEvent
}
from "./MysticOSInteractionContract";



type Handler =
(
    event:MysticOSInteractionEvent
)=>void;



export class MysticOSInteractionRegistry {


    private handlers =
        new Map<string,Handler>();



    register(
        target:string,
        handler:Handler
    ){

        this.handlers.set(
            target,
            handler
        );

    }



    dispatch(
        event:MysticOSInteractionEvent
    ){

        const handler =
            this.handlers.get(
                event.target
            );


        handler?.(event);

    }


}