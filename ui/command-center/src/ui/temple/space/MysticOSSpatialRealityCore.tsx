import type {
    ReactNode
} from "react";


interface Props {

    children:
        ReactNode;

}


export function MysticOSSpatialRealityCore({

    children

}:Props){


    return (

        <div

            data-spatial-core="mysticos-reality-core"

            style={{

                position:
                "relative",


                width:
                "100%",


                height:
                "100%",


                flex:
                1,


                minHeight:
                0,


                display:
                "flex",


                justifyContent:
                "center",


                alignItems:
                "center",


                transformStyle:
                "preserve-3d"

            }}

        >

            {children}

        </div>

    );

}