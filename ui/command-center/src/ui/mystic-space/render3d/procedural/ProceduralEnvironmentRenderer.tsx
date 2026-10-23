import type { ReactNode } from "react";

interface Props {


children: ReactNode;


}



export function ProceduralEnvironmentRenderer({

children

}:Props){


return (

<group

name="procedural-environment"


>


{children}


</group>


);


}

