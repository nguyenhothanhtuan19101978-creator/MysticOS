import type {
 PresenceVisualProfile
} from "./PresenceVisualProfile";


export interface MysticOSLivingCoreContract {


 updateVisualState(
  profile:PresenceVisualProfile
 ):void;


 activate():void;


 deactivate():void;


}
