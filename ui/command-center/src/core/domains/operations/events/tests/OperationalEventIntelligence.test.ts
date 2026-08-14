// @ts-nocheck
import {
    OperationEventIntelligenceAdapter
} from "../OperationEventIntelligenceAdapter";


describe(
    "Operational Event Intelligence",
    ()=>{


        it(
            "detect delayed trip",
            ()=>{


                const adapter =
                    new OperationEventIntelligenceAdapter();


                const result =
                    adapter.analyze({

                        id:"EV001",

                        type:"TRIP_DELAYED",

                        entityId:"TRIP001",

                        description:"Delayed",

                        severity:"HIGH",

                        timestamp:Date.now(),

                        source:"operator"

                    });


                expect(
                    result.attention
                ).toBe(true);


            }
        );


    }
);
