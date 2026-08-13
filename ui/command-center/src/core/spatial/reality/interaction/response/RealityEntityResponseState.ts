export interface RealityEntityResponseState {

entityId:string;

response:
| "activated"
| "synchronized"
| "inspected"
| "transitioned";


changed:boolean;

timestamp:number;

}
