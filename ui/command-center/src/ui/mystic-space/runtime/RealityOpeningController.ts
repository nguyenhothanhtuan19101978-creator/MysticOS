import type {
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
