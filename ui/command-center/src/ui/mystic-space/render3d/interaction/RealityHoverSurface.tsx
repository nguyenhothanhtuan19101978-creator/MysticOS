import type { ReactNode } from "react";
interface Props {

children: ReactNode;

}



export function RealityHoverSurface({

children

}:Props){


return (

<group

onPointerOver={(event)=>{


event.stopPropagation();


}}


>


{children}


</group>

);


}

