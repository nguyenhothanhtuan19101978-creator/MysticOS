import type {
    ReactNode
} from "react";


interface Props {

    id:string;

    zone?:
        | "founder"
        | "temple"
        | "intelligence"
        | "command"
    | "reality";

    z?:number;

    children:ReactNode;

}



const zoneDepth = {


    founder:120,


    temple:300,


    intelligence:220,


    command:80,


    reality:0


};




export function SpatialWorldNode({

    id,

    zone,

    z,

    children

}:Props){


const depth =

    z ??
    (
        zone
        ? zoneDepth[zone]
        : 0
    );



return (

<section


data-spatial-node={id}


data-spatial-zone={zone}



style={{


position:"relative",


width:"100%",


display:"flex",


flexDirection:"column",


transform:

`translateZ(${depth}px)`,



transformStyle:

"preserve-3d"



}}



>


{children}


</section>


);


}


