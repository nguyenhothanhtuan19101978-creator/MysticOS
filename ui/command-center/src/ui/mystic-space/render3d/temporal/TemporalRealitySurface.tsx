import type { ReactNode } from "react";
interface Props {


phase:string;


children: ReactNode;


}



export function TemporalRealitySurface({

phase,

children

}:Props){



return (

<group

name={`temporal-${phase}`}

>

{children}

</group>


);


}

