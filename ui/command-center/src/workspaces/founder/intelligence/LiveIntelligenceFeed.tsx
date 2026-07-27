// src/workspaces/founder/intelligence/LiveIntelligenceFeed.tsx


import {

    useEffect,

    useState,

} from "react";



import {

    intelligenceStream,

} from "../../../core/intelligence/stream";



import type {

    IntelligenceEvent,

} from "../../../core/intelligence/stream";





export default function LiveIntelligenceFeed(){



    const [events,setEvents] =

        useState<IntelligenceEvent[]>(

            intelligenceStream.getRecent()

        );






    useEffect(()=>{



        const unsubscribe =

            intelligenceStream.subscribe(

                event => {


                    setEvents(

                        current =>

                        [

                            ...current.slice(-19),

                            event

                        ]

                    );


                }

            );




        return unsubscribe;



    },[]);







    return (


        <section

            className="
                rounded-lg
                border
                p-5
                space-y-3
            "

        >



            <h3

                className="
                    font-semibold
                "

            >

                ⚡ Live Intelligence Stream

            </h3>




            {

                events.length === 0 && (


                    <p

                        className="
                            text-sm
                            text-muted-foreground
                        "

                    >

                        Waiting for intelligence events...

                    </p>


                )

            }






            <div

                className="
                    space-y-2
                "

            >



                {

                    events.map(

                        event => (


                            <div

                                key={event.id}

                                className="
                                    rounded-md
                                    border
                                    p-3
                                "

                            >


                                <div

                                    className="
                                        font-medium
                                    "

                                >

                                    {event.type}

                                </div>




                                <p

                                    className="
                                        text-sm
                                    "

                                >

                                    {event.message}

                                </p>




                                <p

                                    className="
                                        text-xs
                                    "

                                >

                                    {event.source}

                                    {" • "}

                                    {
                                        new Date(
                                            event.timestamp
                                        )
                                        .toLocaleTimeString()
                                    }

                                </p>



                            </div>


                        )

                    )

                }


            </div>



        </section>


    );

}