import React from "react";

import {
MysticOSRootRuntime
}
from "../root/MysticOSRootRuntime";


export interface MysticOSLiveRealityMountProps {

children?:React.ReactNode;

}


export function MysticOSLiveRealityMount({

children

}:MysticOSLiveRealityMountProps){


return (

<MysticOSRootRuntime>

{children}

</MysticOSRootRuntime>

);


}
