import type { ReactNode } from "react";
interface Props {


name:string;


children: ReactNode;


}



export function CivilizationZoneRenderer({

name,

children

}:Props){


return (

<group

name={name}

>

{children}

</group>


);


}

