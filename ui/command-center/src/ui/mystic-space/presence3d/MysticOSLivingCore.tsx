import {
 MysticOSPresenceController
} from "./MysticOSPresenceController";


import {
 PresenceVisualProfile
} from "./PresenceVisualProfile";


export class MysticOSLivingCore {


 private active:boolean = false;


 private profile:PresenceVisualProfile = {

  auraIntensity:0,

  lightIntensity:0,

  motionLevel:0,

  particleDensity:0

 };


 constructor(
  private controller:MysticOSPresenceController
 ){}


 activate(){

  this.active = true;

 }


 deactivate(){

  this.active = false;

 }


 updateVisualState(
  profile:PresenceVisualProfile
 ){

  this.profile = profile;

 }


 getProfile(){

  return this.profile;

 }


 isActive(){

  return this.active;

 }

}
