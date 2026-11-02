import type { ReactNode } from "react";
interface Props {


evolution:number;


children: ReactNode;


}



export function AdaptiveRealitySurface({

evolution,

children

}:Props){


return (

<group


scale={

1 + evolution * 0.2

}


>


{children}


</group>


);


}

