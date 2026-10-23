import type {
    MysticOSTempleInteractionContract
}
from "./MysticOSTempleInteractionContract";


import type {
    MysticOSInteractionEvent
}
from "./MysticOSInteractionContract";



export class MysticOSTempleInteractionAdapter
implements MysticOSTempleInteractionContract {


    private lastEvent:
        MysticOSInteractionEvent|null =
        null;



    activate(
        event:MysticOSInteractionEvent
    ){


        this.lastEvent = event;


    }



    getLastEvent(){

        return this.lastEvent;

    }


}