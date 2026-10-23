import { describe, it, expect } from "vitest";
import {
    MysticEventBus
}
from "./MysticEventBus";


describe(
    "MysticEventBus",
    ()=>{


        it(
            "delivers events",
            ()=>{


                const bus =
                new MysticEventBus();


                let received =
                false;


                bus.subscribe(
                    "OBSERVATION_CREATED",
                    ()=>{

                        received=true;

                    }
                );


                bus.publish({

                    type:
                    "OBSERVATION_CREATED",

                    timestamp:
                    Date.now(),

                    source:
                    "MysticEyes",

                    payload:{}

                });


                expect(received)
                .toBe(true);


            }
        );


    }
);