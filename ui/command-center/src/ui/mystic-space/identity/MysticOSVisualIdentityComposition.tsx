/**
 * MysticOS Visual Identity Composition
 *
 * MCK-UI-REALITY-011
 *
 * First visual landmark layer.
 */


import {
    FounderSanctum
}
from "../founder/FounderSanctum";



export function MysticOSVisualIdentityComposition(){


    return (

        <div

            style={{

                position:"absolute",

                inset:0,

                pointerEvents:"none"

            }}

        >


            <div

                style={{

                    position:"absolute",

                    inset:0,

                    background:
                    "radial-gradient(circle at center, rgba(80,80,150,0.35), transparent 65%)"

                }}

            />


            <div

                style={{

                    position:"absolute",

                    top:"50%",

                    left:"50%",

                    transform:
                    "translate(-50%,-50%)",

                    pointerEvents:"auto"

                }}

            >

                <FounderSanctum />

            </div>


        </div>

    );

}
