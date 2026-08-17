import type {
    ReactNode
} from "react";


type TempleVisualState =
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "ALERT";


interface Props {

    title: string;

    state: string;

    children: ReactNode;

    visualState?: TempleVisualState;

}



export function TempleShell({

    title,

    state,

    children,

    visualState = "IDLE"

}: Props) {


    const visual =
        visualState === "ALERT"
            ? {
                border: "rgba(255,150,130,0.55)",
                glow: "rgba(255,90,90,0.28)",
                crest: "rgba(255,190,150,0.96)"
            }
            : visualState === "ACTIVE"
                ? {
                    border: "rgba(220,210,255,0.48)",
                    glow: "rgba(100,140,255,0.28)",
                    crest: "rgba(255,231,160,0.92)"
                }
                : visualState === "FOCUS"
                    ? {
                        border: "rgba(180,200,255,0.34)",
                        glow: "rgba(100,150,255,0.18)",
                        crest: "rgba(255,225,150,0.68)"
                    }
                    : {
                        border: "rgba(170,190,255,0.18)",
                        glow: "rgba(100,130,255,0.08)",
                        crest: "rgba(255,220,145,0.42)"
                    };


    return (

        <section

            data-temple-shell="living-space"

            data-temple-visual-state={visualState}

            style={{

                position:"relative",

                zIndex:10,

                isolation:"isolate",

                width:"100%",

                height:"100%",

                minHeight:0,

                display:"flex",

                flexDirection:"column",

                overflow:"hidden",

                boxSizing:"border-box",

                background:`

                    radial-gradient(

                        ellipse at center,

                        rgba(24,32,74,0.025) 0%,

                        rgba(5,8,22,0.035) 45%,

                        rgba(2,3,10,0.045) 100%

                    )

                `,

                backgroundBlendMode:"screen",


                border:

                    `1px solid ${visual.border}`,


                borderRadius:"28px",


                boxShadow:`

                    0 0 0 1px rgba(255,255,255,0.035) inset,

                    0 0 35px ${visual.glow},

                    0 0 90px ${visual.glow},

                    inset 0 0 60px rgba(20,30,90,0.08)

                `,


                color:"#ffffff",


                transition:`

                    border-color 500ms ease,

                    box-shadow 700ms ease

                `

            }}

        >



            <div

                aria-hidden="true"

                style={{

                    position:"absolute",

                    inset:0,

                    pointerEvents:"none",

                    zIndex:0,

                    background:

                        "linear-gradient(180deg, rgba(255,255,255,0.02), transparent)"

                }}

            />



            <header

                style={{

                    position:"relative",

                    zIndex:40,

                    flex:"0 0 auto",

                    display:"flex",

                    flexDirection:"column",

                    alignItems:"center",

                    justifyContent:"center",

                    padding:"22px 28px 14px",

                    textAlign:"center",

                    pointerEvents:"none"

                }}

            >


                <div

                    aria-hidden="true"

                    style={{

                        width:"42px",

                        height:"42px",

                        marginBottom:"8px",

                        display:"grid",

                        placeItems:"center",

                        border:

                            `1px solid ${visual.crest}`,

                        borderRadius:"50%",

                        boxShadow:`

                            0 0 18px ${visual.glow},

                            inset 0 0 14px ${visual.glow}

                        `

                    }}

                >

                    <span

                        style={{

                            width:"12px",

                            height:"12px",

                            transform:"rotate(45deg)",

                            border:

                                `1px solid ${visual.crest}`,

                            boxShadow:

                                `0 0 18px ${visual.crest}`

                        }}

                    />

                </div>



                <h1

                    style={{

                        margin:"5px 0 0",

                        color:"#ffe7a0",

                        fontSize:"clamp(20px,3vw,32px)",

                        fontWeight:800,

                        lineHeight:1.1,

                        letterSpacing:"4px",

                        textShadow:`

                            0 0 18px rgba(255,220,120,0.48),

                            0 0 38px rgba(100,130,255,0.18)

                        `

                    }}

                >

                    {title}

                </h1>



                <span

                    style={{

                        marginTop:"7px",

                        color:"#c9d8ff",

                        fontSize:"12px",

                        letterSpacing:"2px",

                        opacity:0.82

                    }}

                >

                    {state}

                </span>



            </header>





            <div

                data-temple-central-sanctuary="true"

                style={{

                    position:"relative",

                    zIndex:10,

                    flex:1,

                    minHeight:0,

                    height:"100%",

                    overflow:"hidden",

                    boxSizing:"border-box",

                    margin:"0 30px 30px",

                    borderRadius:"18px",

                    border:

                        "1px solid rgba(150,175,255,0.12)",


                    background:

                        "rgba(2,5,18,0.008)",


                    boxShadow:`

                        inset 0 0 35px rgba(50,70,160,0.05),

                        0 0 24px rgba(50,80,180,0.04)

                    `,


                    isolation:"isolate"

                }}

            >



                <div

                    aria-hidden="true"

                    style={{

                        position:"absolute",

                        inset:0,

                        zIndex:20,

                        pointerEvents:"none",

                        borderRadius:"18px",

                        boxShadow:

                            "inset 0 0 45px rgba(40,60,150,0.08)"

                    }}

                />





                <div

                    data-temple-reality-content="true"

                    style={{

                        position:"absolute",

                        inset:0,

                        zIndex:5,

                        overflow:"hidden",

                        background:"transparent"

                    }}

                >

                    {children}

                </div>



            </div>



        </section>

    );

}