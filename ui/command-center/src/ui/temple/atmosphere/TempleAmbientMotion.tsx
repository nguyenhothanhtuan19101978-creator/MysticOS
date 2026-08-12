import type {

    ReactNode

}
from "react";


import type {

    TempleAmbientMotionContract

}
from "../contracts/TempleAmbientMotionContract";



interface Props {


    motion:

        TempleAmbientMotionContract;



    children:

        ReactNode;

}



export function TempleAmbientMotion({

    motion,

    children

}:Props){



    return (

        <div


            data-motion-mode={motion.mode}



            style={{


                position:

                    "relative",


                width:

                    "100%",


                minHeight:

                    "100%",


                animation:

                    motion.enabled

                    ?

                    `mysticos-temple-flow ${motion.duration}ms ease-in-out infinite`

                    :

                    undefined


            }}


        >


            {children}



            <style>

                {`

                @keyframes mysticos-temple-flow {


                    0% {

                        transform:

                            translateY(0px);

                    }


                    50% {

                        transform:

                            translateY(-4px);

                    }


                    100% {

                        transform:

                            translateY(0px);

                    }


                }


                `}

            </style>


        </div>

    );

}
