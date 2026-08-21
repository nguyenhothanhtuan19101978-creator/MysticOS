import {
    FounderSanctum
}
from "../founder/FounderSanctum";


export function FounderZone(){


    return (

        <div

            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                display:"flex",

                alignItems:"center",

                justifyContent:"center",

                zIndex:20

            }}

        >

            <FounderSanctum />

        </div>

    );

}