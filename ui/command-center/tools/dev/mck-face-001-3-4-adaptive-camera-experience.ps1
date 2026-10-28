$root = Split-Path $PSScriptRoot -Parent | Split-Path -Parent


$files = @{

"src\ui\mystic-space\camera\MysticOSCameraExperienceMode.ts" = @'
export type CameraExperienceMode =

 | "cinematic"

 | "presence"

 | "exploration"

 | "interaction";
'@


"src\ui\mystic-space\camera\MysticOSCameraExperienceContext.ts" = @'
export interface CameraExperienceContext {


 currentZone:string;


 focusType:
  | "core"
  | "temple"
  | "world"
  | "entity";


 urgency:number;


 immersion:number;


}
'@


"src\ui\mystic-space\camera\MysticOSCameraPerspectiveProfile.ts" = @'
export interface CameraPerspectiveProfile {


 distance:number;


 height:number;


 angle:number;


 smoothness:number;


}
'@


"src\ui\mystic-space\camera\MysticOSAdaptiveCameraController.ts" = @'
import {
 CameraExperienceContext
} from "./MysticOSCameraExperienceContext";


import {
 CameraPerspectiveProfile
} from "./MysticOSCameraPerspectiveProfile";


import {
 CameraExperienceMode
} from "./MysticOSCameraExperienceMode";


export class MysticOSAdaptiveCameraController {


 private mode:CameraExperienceMode =
 "presence";


 setMode(
  mode:CameraExperienceMode
 ){

  this.mode = mode;

 }


 calculatePerspective(
  context:CameraExperienceContext
 ):CameraPerspectiveProfile {


  switch(context.focusType){


   case "core":

    return {

     distance:5,

     height:2,

     angle:0,

     smoothness:0.9

    };


   case "temple":

    return {

     distance:15,

     height:8,

     angle:45,

     smoothness:0.7

    };


   case "entity":

    return {

     distance:3,

     height:1.8,

     angle:0,

     smoothness:0.8

    };


   default:

    return {

     distance:20,

     height:10,

     angle:45,

     smoothness:0.5

    };

  }

 }


 getMode(){

  return this.mode;

 }

}
'@


"MCK-FACE-001.3.4-adaptive-camera-experience.manifest.json" = @'
{
 "milestone":
 "MCK-FACE-001.3.4",

 "layer":
 "Adaptive Camera Experience",

 "purpose":
 "Select camera perspective based on reality context",

 "principle":
 "Perspective serves experience"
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
Write-Host "MCK-FACE-001.3.4 Adaptive Camera Experience deployed."