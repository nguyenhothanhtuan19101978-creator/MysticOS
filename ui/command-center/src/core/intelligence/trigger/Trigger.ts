export type TriggerType =

 | "threshold"

 | "pattern"

 | "event"

 | "schedule";



export interface Trigger {


 id:string;


 name:string;


 type:TriggerType;


 condition:string;


 enabled:boolean;


}