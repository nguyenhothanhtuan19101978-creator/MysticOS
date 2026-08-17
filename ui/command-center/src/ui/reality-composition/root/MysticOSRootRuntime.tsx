import React from "react";

import {
MysticOSRealityComposition
}
from "../components/MysticOSRealityComposition";


export interface MysticOSRootRuntimeProps {

children?:React.ReactNode;

}


export function MysticOSRootRuntime({

children

}:MysticOSRootRuntimeProps){


return (

<MysticOSRealityComposition>

{children}

</MysticOSRealityComposition>

);


}
