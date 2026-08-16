export interface TempleCommandSurface {

    id:string;

    label:string;

    target:string;

    action:
        | "OPEN"
        | "FOCUS"
        | "SELECT";

}