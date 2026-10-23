
export interface TempleMemoryRecord {


id:string;


eventType:string;


emotion:
"CALM"
|
"CURIOUS"
|
"CONNECTED"
|
"AWAKENED";


importance:number;


timestamp:number;


context?:unknown;


}

