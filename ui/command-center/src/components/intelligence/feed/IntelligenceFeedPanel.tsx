// src/components/intelligence/feed/IntelligenceFeedPanel.tsx


import {

    useEffect,

    useState

} from "react";



import {

    runtimeEventStream

} from "../../../core/events";



import type {

    RuntimeEvent

} from "../../../core/events";



import {

    IntelligenceEventCard

} from "./IntelligenceEventCard";








export function IntelligenceFeedPanel(){



    const [

        events,

        setEvents

    ] = useState<RuntimeEvent[]>(

        () =>
            runtimeEventStream.latest(10)

    );







    useEffect(()=>{



        const unsubscribe =

            runtimeEventStream.subscribe(

                event => {


                    setEvents(

                        current =>

                            [

                                ...current,

                                event

                            ].slice(-10)

                    );


                }

            );



        return unsubscribe;



    },[]);







    return (

        <section>


            <h2>

                ⚡ Live Intelligence Feed

            </h2>



            {
                events.map(

                    event =>


                    <IntelligenceEventCard

                        key={
                            event.id
                        }

                        event={
                            event
                        }


                    />

                )

            }


        </section>

    );


}