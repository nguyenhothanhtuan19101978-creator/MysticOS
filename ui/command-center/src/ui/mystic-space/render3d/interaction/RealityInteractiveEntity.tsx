import type { ReactNode } from "react";

interface Props {

id:string;

children: ReactNode;

onSelect?:()=>void;

}



export function RealityInteractiveEntity({

id,

children,

onSelect

}:Props){



return (


<group

userData={{

entityId:id

}}


onClick={()=>{


onSelect?.();


}}


>


{children}


</group>


);


}

