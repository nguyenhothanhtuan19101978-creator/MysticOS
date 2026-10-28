import {

RealitySpatialLabel

}

from "./RealitySpatialLabel";



interface Props {

name:string;

}



export function RealityEntityOverlay({

name

}:Props){


return (

<RealitySpatialLabel>

{name}

</RealitySpatialLabel>

);


}

