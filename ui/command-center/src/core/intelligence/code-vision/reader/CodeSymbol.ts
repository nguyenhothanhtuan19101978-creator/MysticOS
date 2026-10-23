export interface CodeSymbol {

    name:string;


    type:
        | "IMPORT"
        | "EXPORT"
        | "COMPONENT"
        | "FUNCTION"
        | "HOOK"
        | "UNKNOWN";


    location:number;

}