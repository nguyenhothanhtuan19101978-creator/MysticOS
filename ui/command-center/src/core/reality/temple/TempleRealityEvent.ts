
export type TempleRealityEventType =

| "TEMPLE_ENTER"
| "TEMPLE_OBSERVE"
| "TEMPLE_INTERACT"
| "TEMPLE_REMEMBER"
| "TEMPLE_RESPOND"
| "TEMPLE_AWAKEN";


export interface TempleRealityEvent {

id:string;

type:
TempleRealityEventType;


timestamp:number;


source:
"USER"
|
"AGENT"
|
"SYSTEM";


payload?:unknown;


}

