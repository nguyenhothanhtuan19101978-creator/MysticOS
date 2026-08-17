export interface LivingInterfaceContract {

 surface:string;

 worlds:WorldCompositionContract[];

 state:
  | "AWAKENING"
  | "ACTIVE"
  | "EVOLVING";

}
