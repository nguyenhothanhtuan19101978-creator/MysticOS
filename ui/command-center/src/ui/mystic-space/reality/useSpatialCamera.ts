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
