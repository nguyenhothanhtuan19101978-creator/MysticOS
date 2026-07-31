export type MysticInteractionMode =

    | "LISTENING"

    | "GUIDING"

    | "EXPLAINING"

    | "REFLECTING";





export interface MysticInteractionContext {


    id:string;


    presenceId:string;


    mode:MysticInteractionMode;


    topic:string;


    startedAt:number;


}
