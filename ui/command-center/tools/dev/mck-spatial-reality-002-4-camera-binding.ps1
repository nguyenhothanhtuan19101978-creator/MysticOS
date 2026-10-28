# ==================================================
# MCK-SPATIAL-REALITY-002.4
# Spatial Camera Binding
# ==================================================

$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-002.4 ==="



@'
export interface SpatialCameraState {


x:number;


y:number;


z:number;


zoom:number;



target?:string;


}



export class SpatialCameraRuntime {



private state:

SpatialCameraState = {


x:0,


y:0,


z:800,


zoom:1



};



getState(){

return this.state;

}



focus(

target:string,

position?:Partial<SpatialCameraState>

){


this.state = {


...this.state,


...position,


target



};


}



move(

position:Partial<SpatialCameraState>

){


this.state = {


...this.state,


...position



};


}



}



export const spatialCameraRuntime =

new SpatialCameraRuntime();

'@ | Out-File `
-Encoding utf8 `
"$root/SpatialCameraRuntime.ts"



@'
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




const CameraContext =

createContext(

spatialCameraRuntime

);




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
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialCameraProvider.tsx"



@'
import {

useCameraRuntime

}

from "./SpatialCameraProvider";



export function useSpatialCamera(){



const camera =

useCameraRuntime();




return {


focus:

camera.focus.bind(camera),



move:

camera.move.bind(camera),



state:

camera.getState()


};



}
'@ | Out-File `
-Encoding utf8 `
"$root/useSpatialCamera.ts"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-002.4 COMPLETE"