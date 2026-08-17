export interface CommandCenterRealityContract {

 id:string;


 surfaces:string[];


 state:
 | "AWAKENING"
 | "ACTIVE"
 | "EVOLVING";


 spatialMode:boolean;


}

