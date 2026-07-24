export type MysticEventType =

"BOOT_COMPLETE"

|
"SYSTEM_READY"

|
"FOUNDER_CONNECTED"

|
"COMMAND_RECEIVED"

|
"UNIVERSE_EVENT";


export interface MysticEvent {


type:MysticEventType;


message:string;


timestamp:number;


}
