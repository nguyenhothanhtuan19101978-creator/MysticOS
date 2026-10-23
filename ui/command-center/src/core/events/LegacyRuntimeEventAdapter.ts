// src/core/events/LegacyRuntimeEventAdapter.ts


import {
    MysticEventBus
} from "../../events/EventBus";


import type {
    MysticEvent
} from "../../events/EventTypes";


import {
    runtimeEventStream
} from "./RuntimeEventStream";





let activated = false;





export function ActivateLegacyRuntimeEventAdapter(){



    if(activated){


        console.log(

            "⚠ Legacy Runtime Event Adapter already active"

        );


        return;


    }





    activated = true;




    console.log(

        "👁 Legacy Runtime Event Adapter activated"

    );





    MysticEventBus.subscribe(

        (
            event:MysticEvent

        )=>{





            runtimeEventStream.publish({



                id:

                    crypto.randomUUID(),





                type:

                    event.type,





                source:

                    "LEGACY_EVENT",





                message:

                    event.message,





                timestamp:

                    event.timestamp,





                payload:

                    event



            });




        }

    );



}
