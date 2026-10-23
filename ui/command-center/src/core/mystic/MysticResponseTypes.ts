export type MysticResponseKind =

    | "GREETING"

    | "EXPLANATION"

    | "REFLECTION"

    | "GUIDANCE";





export interface MysticResponse {


    id:string;


    interactionId:string;


    kind:MysticResponseKind;


    message:string;


    voiceStyle:string;


    createdAt:number;


}
