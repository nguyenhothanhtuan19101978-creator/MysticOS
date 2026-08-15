$root = Split-Path $PSScriptRoot -Parent | Split-Path -Parent

$files = @{

"src\ui\mystic-space\runtime\RealityOpeningSequence.ts" = @'
export type OpeningState =
  | "initializing"
  | "awakening"
  | "revealing"
  | "stabilizing"
  | "ready";


export interface RealityOpeningSequenceState {

  state: OpeningState;

  startedAt:number;

  completedAt?:number;

}
'@


"src\ui\mystic-space\runtime\RealityOpeningController.ts" = @'
import {
 OpeningState
} from "./RealityOpeningSequence";


export class RealityOpeningController {

 private state:OpeningState =
   "initializing";


 start(){

   this.transition("awakening");

 }


 transition(
   next:OpeningState
 ){

   this.state = next;

 }


 complete(){

   this.transition("ready");

 }


 getState(){

   return this.state;

 }

}
'@


"src\ui\mystic-space\runtime\RealityStartupState.ts" = @'
export interface RealityStartupState {

 rendererReady:boolean;

 cameraReady:boolean;

 layersReady:boolean;

 presenceReady:boolean;

}

export const initialRealityStartupState:RealityStartupState = {

 rendererReady:false,

 cameraReady:false,

 layersReady:false,

 presenceReady:false

};
'@


"src\ui\mystic-space\runtime\PresenceAwakeningEvent.ts" = @'
export interface PresenceAwakeningEvent {

 type:
 "MYSTICOS_PRESENCE_AWAKENED";


 entity:string;


 timestamp:number;

}
'@

}


foreach($file in $files.Keys){

    $path = Join-Path $root $file

    $folder = Split-Path $path

    if(!(Test-Path $folder)){
        New-Item -ItemType Directory -Path $folder -Force | Out-Null
    }

    Set-Content `
      -Path $path `
      -Value $files[$file] `
      -Encoding UTF8

    Write-Host "Created: $file"
}


Write-Host ""
Write-Host "MCK-FACE-001.1.5 foundation deployed."