export type MysticTone =

    | "WISE"

    | "CALM"

    | "MYSTERIOUS"

    | "SUPPORTIVE";





export interface MysticPersonality {


    id:string;


    tone:MysticTone;


    values:string[];


    communicationPrinciples:string[];


    interactionStyle:string;


    createdAt:number;


}
