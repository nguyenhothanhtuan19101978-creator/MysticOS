$root = Split-Path $PSScriptRoot -Parent | Split-Path -Parent


$files = @{

"src\ui\mystic-space\camera\MysticOSCameraMode.ts" = @'
export type MysticOSCameraMode =

 | "awakening"

 | "presence"

 | "exploration"

 | "focus";
'@


"src\ui\mystic-space\camera\MysticOSCameraContract.ts" = @'
import {
 MysticOSCameraMode
} from "./MysticOSCameraMode";


export interface MysticOSCameraState {


 position:{
  x:number;
  y:number;
  z:number;
 };


 target:{
  x:number;
  y:number;
  z:number;
 };


 zoom:number;


 mode:MysticOSCameraMode;

}
'@


"src\ui\mystic-space\camera\MysticOSCameraFocus.ts" = @'
export interface CameraFocusTarget {


 id:string;


 position:{
  x:number;
  y:number;
  z:number;
 };


 priority:number;


}
'@


"src\ui\mystic-space\camera\MysticOSCameraController.ts" = @'
import {
 MysticOSCameraMode
} from "./MysticOSCameraMode";


import {
 MysticOSCameraState
} from "./MysticOSCameraContract";


import {
 CameraFocusTarget
} from "./MysticOSCameraFocus";


export class MysticOSCameraController {


 private state:MysticOSCameraState = {


  position:{
   x:0,
   y:5,
   z:10
  },


  target:{
   x:0,
   y:0,
   z:0
  },


  zoom:1,


  mode:"presence"

 };


 private focusTargets:CameraFocusTarget[]=[];


 setMode(
  mode:MysticOSCameraMode
 ){

  this.state.mode = mode;

 }


 focus(
  target:CameraFocusTarget
 ){

  this.focusTargets.push(target);

 }


 getState(){

  return this.state;

 }


 getFocusTarget(){

  return this.focusTargets
   .sort(
    (a,b)=>
    b.priority-a.priority
   )[0];

 }

}
'@


"MCK-FACE-001.3-camera-intelligence.manifest.json" = @'
{
 "milestone":
 "MCK-FACE-001.3",

 "layer":
 "Spatial Camera Intelligence",

 "purpose":
 "Define MysticOS Reality observation system",

 "principle":
 "Perspective creates experience"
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
Write-Host "MCK-FACE-001.3 Camera Intelligence deployed."