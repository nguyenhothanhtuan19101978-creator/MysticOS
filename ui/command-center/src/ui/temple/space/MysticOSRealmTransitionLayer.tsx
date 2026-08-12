import type {
    MysticOSRealmTransitionState
}
from "./MysticOSRealmTransitionRuntime";


interface Props {

    transition:
        MysticOSRealmTransitionState;

}



export function MysticOSRealmTransitionLayer({

    transition

}:Props){


    if(!transition.active){

        return null;

    }



    return (

        <div

            data-realm-transition="active"

            data-from-realm={
                transition.fromRealm
            }

            data-to-realm={
                transition.toRealm
            }

            style={{

                position:"absolute",

                inset:0,

                zIndex:20,

                pointerEvents:"none",

                display:"flex",

                alignItems:"center",

                justifyContent:"center",

                background:
                `
                radial-gradient(
                    circle,
                    rgba(255,215,0,0.25),
                    rgba(0,0,0,0.9)
                )
                `

            }}

        >

            <div>

                Entering Realm...

            </div>


        </div>

    );

}