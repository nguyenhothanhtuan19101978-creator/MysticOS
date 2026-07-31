export type MysticVoiceStyle =

    | "FORMAL"

    | "WISE"

    | "WARM"

    | "MYSTICAL";





export interface MysticVoiceProfile {


    id:string;


    style:MysticVoiceStyle;


    greeting:string;


    responsePrinciples:string[];


    languagePrinciples:string[];


    createdAt:number;


}
