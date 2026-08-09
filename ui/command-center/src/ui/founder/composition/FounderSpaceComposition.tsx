import {

    FounderSpaceSurface

}
from "../surface/FounderSpaceSurface";


import {

    MYSTICOS_FOUNDER_SPACE

}
from "../state/FounderSpaceState";


interface Props {


    children:

        React.ReactNode;

}



export function FounderSpaceComposition({

    children

}: Props){



    return (

        <FounderSpaceSurface

            space={

                MYSTICOS_FOUNDER_SPACE

            }

        >

            {children}


        </FounderSpaceSurface>

    );

}