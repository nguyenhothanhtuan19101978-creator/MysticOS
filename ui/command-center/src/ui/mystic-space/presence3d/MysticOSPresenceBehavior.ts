import {
 MysticOSPresenceState
} from "./MysticOSPresenceState";

import {
 PresenceVisualProfile
} from "./PresenceVisualProfile";


export interface MysticOSPresenceBehavior {


 state:MysticOSPresenceState;


 setState(
  state:MysticOSPresenceState
 ):void;


 getVisualProfile():
 PresenceVisualProfile;

}
