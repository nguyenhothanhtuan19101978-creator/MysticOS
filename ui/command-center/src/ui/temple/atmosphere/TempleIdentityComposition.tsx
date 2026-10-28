import type {

    ReactNode

}

from "react";


import type {

    TempleIdentityCompositionContract

}

from "../contracts/TempleIdentityCompositionContract";



interface Props {


    identity:

        TempleIdentityCompositionContract;



    children:

        ReactNode;

}



export function TempleIdentityComposition({

    identity,

    children

}: Props) {



    if (!identity.enabled) {

        return null;

    }



    return (

        <section


            data-identity-id={

                identity.id

            }


            data-identity-title={

                identity.title

            }


            data-identity-enabled={

                identity.enabled

            }


            data-identity-harmony={

                identity.harmony

            }


            data-symbol-visible={

                identity.symbolVisible

            }


            data-emblem-visible={

                identity.emblemVisible

            }



            style={{


                position:

                    "relative",


                display:

                    "flex",


                flexDirection:

                    "column",


                flex:

                    "1",


                width:

                    "100%",


                height:

                    "100%",


                minHeight:

                    0,


                overflow:

                    "hidden",


                alignItems:

                    "center",


                justifyContent:

                    "center",


                opacity:

                    identity.harmony

            }}


        >


            {children}


        </section>

    );

}