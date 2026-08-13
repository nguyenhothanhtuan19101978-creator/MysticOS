import type {
    ReactNode
} from "react";


import {
    TempleAtmosphere
} from "../TempleAtmosphere";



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

            data-temple-shell="living-space"

            style={{


                position:"relative",


                width:"100%",


                height:"100%",


                minHeight:0,


                display:"flex",


                flexDirection:"column",


                overflow:"hidden",


                boxSizing:"border-box",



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


                    zIndex:2,


                    flex:"0 0 auto",


                    textAlign:"center",


                    padding:"16px 20px"


                }}

            >


                <h1

                    style={{


                        margin:0,


                        color:"#ffe7a0",


                        fontSize:"32px",


                        fontWeight:800,


                        letterSpacing:"4px",


                        textShadow:

                        "0 0 18px rgba(255,220,120,0.55)"


                    }}

                >

                    🏛 {title}


                </h1>




                <span

                    style={{


                        display:"block",


                        marginTop:"8px",


                        color:"#c9d8ff",


                        fontSize:"14px",


                        letterSpacing:"2px"


                    }}

                >

                    {state}


                </span>



            </header>





            <div

                style={{


                    position:"relative",


                    zIndex:2,


                    flex:1,


                    minHeight:0,


                    height:"100%",


                    overflow:"hidden",


                    boxSizing:"border-box"


                }}

            >

                {children}


            </div>



        </section>


    );

}