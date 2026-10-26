export interface MysticOSWorldEventContract {


    id:string;


    type:string;


    source:string;


 payload: { worldId: string; [key: string]: unknown };


    timestamp:number;


}
