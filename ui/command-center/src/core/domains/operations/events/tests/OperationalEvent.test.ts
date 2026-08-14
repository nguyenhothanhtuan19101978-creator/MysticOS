import {
 OperationEventFactory
} from "../OperationEventFactory";


export function OperationalEventTest(){


const factory =
new OperationEventFactory();



const event =
factory.create(

"START_TRIP",

"VEHICLE",

"VEH-001",

{
route:"A-B"
}

);



return (

event.type==="START_TRIP"

);


}
