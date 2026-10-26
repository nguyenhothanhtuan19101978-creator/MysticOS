import type {
MysticOSSpatialCameraStateContract
}
from "./MysticOSSpatialCameraStateContract";


export class MysticOSSpatialCameraRuntimeController {



private cameras =
new Map<
string,
MysticOSSpatialCameraStateContract
>();



register(
camera:MysticOSSpatialCameraStateContract
){

this.cameras.set(
camera.cameraId,
camera
);

}



move(
cameraId:string,
 position:{ x: number; y: number; z: number }
){

const camera =
this.cameras.get(
cameraId
);


if(!camera)
return;


camera.position =
position;

}



rotate(
cameraId:string,
 rotation:{ x: number; y: number; z: number }
){

const camera =
this.cameras.get(
cameraId
);


if(!camera)
return;


camera.rotation =
rotation;

}



resolve(
cameraId:string
){

return this.cameras.get(
cameraId
);

}


}
