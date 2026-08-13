import type {
MysticOSRealityRenderOrderContract
}
from "./MysticOSRealityRenderOrderContract";


export class MysticOSRealityRenderOrderingEngine {



private orders:
MysticOSRealityRenderOrderContract[] = [];



register(
order:MysticOSRealityRenderOrderContract
){

this.orders.push(
order
);

}



resolve(){

return this.orders
.filter(
item=>item.enabled
)
.sort(
(a,b)=>a.order-b.order
);

}



}
