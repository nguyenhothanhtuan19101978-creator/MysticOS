export type WorldEvent =

    | "world.loading"
    | "world.ready"
    | "world.enter"
    | "world.leave";



export interface WorldEventPayload {


    worldId:string;


}