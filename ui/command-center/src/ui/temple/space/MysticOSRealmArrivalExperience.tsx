import type {
    MysticOSRealmArrivalState
}
from "./MysticOSRealmArrivalState";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticOSRealmArrivalExperience({

    arrival

}:Props){


    if(!arrival.arrived){

        return null;

    }



    return (

        <div

            data-realm-arrival="true"

            data-realm-id={
                arrival.realmId
            }


            style={{

                position:"absolute",

                inset:0,

                zIndex:30,

                display:"flex",

                alignItems:"center",

                justifyContent:"center",

                pointerEvents:"none",

                background:
                `
                radial-gradient(
                    circle,
                    rgba(255,215,0,0.18),
                    rgba(2,3,10,0.95)
                )
                `,

                color:"#ffffff",

                fontSize:"24px",

                letterSpacing:"2px"

            }}

        >

            {arrival.message}

        </div>

    );

}