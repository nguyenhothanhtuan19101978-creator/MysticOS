import React from "react";


export interface RealityLayerProps {

 children?:React.ReactNode;

}



export function MysticOSRealityComposition({

children

}:RealityLayerProps){


return (

<div

className="mysticos-reality-root"

>

{children}

</div>

);


}
