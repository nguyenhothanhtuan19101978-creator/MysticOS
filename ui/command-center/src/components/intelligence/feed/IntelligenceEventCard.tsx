// src/components/intelligence/feed/IntelligenceEventCard.tsx


import type {

    RuntimeEvent

} from "../../../core/events";







interface Props {


    event:RuntimeEvent;


}







export function IntelligenceEventCard(

    {
        event
    }:Props

){


    return (

        <article

            style={{

                border:
                "1px solid #333",

                padding:
                "10px",

                marginBottom:
                "8px",

                borderRadius:
                "8px",

                background:
                "#151515",

                color:
                "#fff"

            }}

        >


            <strong>

                {event.type}

            </strong>



            <p>

                {event.message}

            </p>



            <small>

                {event.source}

                {" | "}

                {
                    new Date(
                        event.timestamp
                    ).toLocaleTimeString()
                }

            </small>


        </article>

    );


}