import type { WorldCompositionContract } from "./WorldCompositionContract";

export interface LivingInterfaceContract {

 surface:string;

 worlds:WorldCompositionContract[];

 state:
  | "AWAKENING"
  | "ACTIVE"
  | "EVOLVING";

}

