import type {
 OperationEventContract
} from "./OperationEventContract";


export class OperationEventFactory {


create(

type:
OperationEventContract["type"],

entityType:
OperationEventContract["entityType"],

entityId:string,

payload:unknown

):OperationEventContract {


return {


id:
crypto.randomUUID(),


type,


entityType,


entityId,


payload,


timestamp:
Date.now()


};


}


}
