import type { ReactNode } from "react";


import {

RealitySafeMode

}

from "./RealitySafeMode";



interface Props{

children:ReactNode;

}



export function RealityMountGuard({

children

}:Props){



if(

RealitySafeMode.enabled

){


return null;


}


return <>{children}</>;


}

