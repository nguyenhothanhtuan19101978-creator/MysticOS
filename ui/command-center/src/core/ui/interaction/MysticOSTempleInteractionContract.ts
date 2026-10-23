import type {
    MysticOSInteractionEvent
}
from "./MysticOSInteractionContract";



export interface MysticOSTempleInteractionContract {


    activate(
        event:MysticOSInteractionEvent
    ):void;


}