import type {

ReactNode

} from "react";


import {

createContext,

useContext

}

from "react";


import {

spatialCameraRuntime

}

from "./SpatialCameraRuntime";




export const CameraContext =
  createContext(spatialCameraRuntime);



interface Props {


children:ReactNode;


}



export function SpatialCameraProvider({

children

}:Props){


return (


<CameraContext.Provider

value={spatialCameraRuntime}

>


{children}


</CameraContext.Provider>


);


}



export function useCameraRuntime(){


return useContext(

CameraContext

);


}
