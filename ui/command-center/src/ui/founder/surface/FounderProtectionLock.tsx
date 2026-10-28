import type {

    FounderLockContract

}
from "../contracts/FounderLockContract";



interface Props {


    lock:

        FounderLockContract;



    onActivate?:

        () => void;

}



export function FounderProtectionLock({

    lock,

    onActivate

}: Props){



    if(!lock.enabled){

        return null;

    }



    const isOpen =

        lock.state === "OPEN";



    return (

        <button


            type="button"


            onClick={

                onActivate

            }


            data-lock-state={

                lock.state

            }


            style={{


                width:

                    "120px",



                height:

                    "120px",



                borderRadius:

                    "50%",



                border:

                    "2px solid gold",



                background:

                    isOpen

                        ? "rgba(255,215,0,0.25)"

                        : "rgba(0,0,0,0.75)",



                color:

                    "gold",



                cursor:

                    "pointer",



                transition:

                    "all 700ms ease"

            }}

        >

            {isOpen

                ? "🔓"

                : "🔐"

            }


        </button>

    );

}