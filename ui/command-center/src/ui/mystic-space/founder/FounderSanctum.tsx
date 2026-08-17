import {
    FounderGenesisMark
}
from "./FounderGenesisMark";


import {
    FounderPresence
}
from "./FounderPresence";



export function FounderSanctum(){

    return (

        <section

            data-founder-sanctum="true"

            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                padding:"32px"

            }}

        >


            <FounderGenesisMark />


            <FounderPresence />


        </section>

    );

}
