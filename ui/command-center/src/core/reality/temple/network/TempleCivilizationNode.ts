
import type {
TempleNetworkAgent
}
from "./TempleNetworkAgent";


export interface TempleCivilizationNode {


id:string;


agent:
TempleNetworkAgent;


connectionLevel:number;


status:

"ONLINE"
|
"OFFLINE"
|
"SYNCING";


}

