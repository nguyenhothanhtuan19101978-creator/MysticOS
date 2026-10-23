import type {
 MysticOSPresenceState
} from "./MysticOSPresenceState";

import type {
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
