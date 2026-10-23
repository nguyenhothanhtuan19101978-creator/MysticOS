export interface RealityEntityInteractionEvent {

    entityId:string;

    type:
        | "observe"
        | "activate"
        | "navigate"
        | "communicate";

    timestamp:number;

}
