export interface CodeMeaning {

    role:
        | "UI"
        | "RUNTIME"
        | "ARCHITECTURE"
        | "UNKNOWN";


    description:string;


    confidence:number;

}