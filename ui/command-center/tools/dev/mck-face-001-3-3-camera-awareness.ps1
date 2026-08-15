$root = Split-Path $PSScriptRoot -Parent | Split-Path -Parent


$files = @{

"src\ui\mystic-space\camera\MysticOSSpatialObservation.ts" = @'
export interface SpatialObservation {


 id:string;


 type:
  | "core"
  | "temple"
  | "world"
  | "entity";


 position:{
  x:number;
  y:number;
  z:number;
 };


 visibility:number;


 importance:number;


}
'@


"src\ui\mystic-space\camera\MysticOSCameraAwarenessState.ts" = @'
export type CameraAwarenessState =

 | "unknown"

 | "observing"

 | "tracking"

 | "focused";
'@


"src\ui\mystic-space\camera\MysticOSCameraAwarenessController.ts" = @'
import {
 SpatialObservation
} from "./MysticOSSpatialObservation";


import {
 CameraAwarenessState
} from "./MysticOSCameraAwarenessState";


export class MysticOSCameraAwarenessController {


 private state:CameraAwarenessState =
 "unknown";


 private observations:SpatialObservation[] = [];


 observe(
  observation:SpatialObservation
 ){

  this.state = "observing";

  this.observations.push(
   observation
  );

 }


 evaluateFocus(){


  if(
   this.observations.length === 0
  ){

   return null;

  }


  const target =
   this.observations
   .sort(
    (a,b)=>

    (
     b.importance *
     b.visibility
    )
    -
    (
     a.importance *
     a.visibility
    )

   )[0];


  this.state = "focused";


  return target;

 }


 getState(){

  return this.state;

 }


 clear(){

  this.observations=[];

  this.state="unknown";

 }

}
'@


"MCK-FACE-001.3.3-camera-awareness.manifest.json" = @'
{
 "milestone":
 "MCK-FACE-001.3.3",

 "layer":
 "Spatial Camera Awareness",

 "purpose":
 "Enable camera observation intelligence",

 "principle":
 "Observation precedes interaction"
}
'@

}



foreach($file in $files.Keys){

    $path = Join-Path $root $file

    $folder = Split-Path $path -Parent


    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        -Force | Out-Null

    }


    Set-Content `
    -Path $path `
    -Value $files[$file] `
    -Encoding UTF8


    Write-Host "Created: $file"

}


Write-Host ""
Write-Host "MCK-FACE-001.3.3 Spatial Camera Awareness deployed."