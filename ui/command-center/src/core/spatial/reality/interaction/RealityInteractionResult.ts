export interface RealityInteractionResult {

entityId:string;

accepted:boolean;

state:
| "processed"
| "rejected"
| "pending";


timestamp:number;

}
