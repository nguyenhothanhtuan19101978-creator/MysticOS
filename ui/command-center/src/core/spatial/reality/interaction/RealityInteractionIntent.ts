export interface RealityInteractionIntent {

entityId:string;

intent:
| "inspect"
| "activate"
| "synchronize"
| "transition";


source:
| "user"
| "runtime"
| "intelligence";


timestamp:number;

}
