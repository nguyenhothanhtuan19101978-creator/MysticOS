import type {
 PresenceAnimationProfile
} from "./PresenceAnimationProfile";


export interface MysticOSRealityMotionRendererBinding {


 bind(
  profile:PresenceAnimationProfile
 ):void;


 update(
  deltaTime:number
 ):void;


 reset():void;

}
