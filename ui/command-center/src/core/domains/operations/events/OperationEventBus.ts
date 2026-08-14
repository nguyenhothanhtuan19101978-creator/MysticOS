import type {
 OperationEventContract
} from "./OperationEventContract";


export class OperationEventBus {


private handlers:
Array<
(event:OperationEventContract)=>void
>
=[];



subscribe(

handler:
(event:OperationEventContract)=>void

){

this.handlers.push(handler);

}



publish(
event:OperationEventContract
){

this.handlers.forEach(
handler=>handler(event)
);

}


}
