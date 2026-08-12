import type {
    ReactNode
}
from "react";


import {
    TempleAtmosphere
}
from "../TempleAtmosphere";


interface Props {

    title:string;

    state:string;

    children:ReactNode;

}



export function TempleShell({

    title,

    state,

    children

}:Props){


    return (

        <section

            data-temple-shell="dashboard"

            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                minHeight:0,

                display:"flex",

                flexDirection:"column",

                overflow:"hidden",

                background:
                `
                radial-gradient(
                    circle at center,
                    #18204a 0%,
                    #050816 45%,
                    #02030a 100%
                )
                `,

                color:"#ffffff"

            }}

        >

            <TempleAtmosphere />


            <header

                style={{

                    position:"relative",

                    zIndex:2

                }}

            >

                <h1>

                    🏛 {title}

                </h1>


                <span>

                    {state}

                </span>


            </header>



            <div

                style={{

                    position:"relative",

                    zIndex:2,

                    flex:1,

                    minHeight:0,

                    overflow:"hidden"

                }}

            >

                {children}

            </div>


        </section>

    );

}