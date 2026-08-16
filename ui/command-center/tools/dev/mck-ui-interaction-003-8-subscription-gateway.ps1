$root="src/ui/temple/interaction/subscription"


$folders=@(
    $root,
    "$root/tests"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        | Out-Null

    }

}



@'
import type {

TempleInteractionEvent

}

from "../event-stream/TempleInteractionEventStreamContract";



export type TempleInteractionSubscriber =

(
event:TempleInteractionEvent
)=>void;



export interface TempleSubscription {


    id:string;


    subscriber:

    TempleInteractionSubscriber;


}
'@ |
Set-Content `
"$root/TempleInteractionSubscriptionContract.ts"





@'
import type {

TempleInteractionEvent

}

from "../event-stream/TempleInteractionEventStreamContract";



import type {

TempleInteractionSubscriber

}

from "./TempleInteractionSubscriptionContract";




class TempleInteractionSubscriptionGateway {



private subscriptions:

Map<string,TempleInteractionSubscriber>

=

new Map();





subscribe(

id:string,

subscriber:
TempleInteractionSubscriber

){


this.subscriptions.set(

id,

subscriber

);



return ()=>{


this.unsubscribe(id);


};


}





unsubscribe(

id:string

){


this.subscriptions.delete(id);


}





dispatch(

event:TempleInteractionEvent

){


this.subscriptions.forEach(

subscriber=>{


subscriber(event);


}

);


}





clear(){

this.subscriptions.clear();

}



}



export const templeInteractionSubscriptionGateway =

new TempleInteractionSubscriptionGateway();
'@ |
Set-Content `
"$root/TempleInteractionSubscriptionGateway.ts"







@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionSubscriptionGateway

}

from "../TempleInteractionSubscriptionGateway";



describe(

"MCK-UI-INTERACTION-003.8 Subscription Gateway",

()=>{


it(

"dispatches event to subscriber",

()=>{


let received:any;



templeInteractionSubscriptionGateway.subscribe(

"temple-shell",

event=>{

received=event;

}

);



templeInteractionSubscriptionGateway.dispatch({

surfaceId:

"temple-main",


type:

"OPEN",


timestamp:

Date.now()

});



expect(

received.type

)

.toBe(

"OPEN"

);



});



});
'@ |
Set-Content `
