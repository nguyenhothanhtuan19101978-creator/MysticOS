import type {
 OperationEventContract
} from "./OperationEventContract";


export class OperationEventHandler {


handle(
event:OperationEventContract
){


return {


received:true,


eventType:event.type,


entity:event.entityId


};


}


}
