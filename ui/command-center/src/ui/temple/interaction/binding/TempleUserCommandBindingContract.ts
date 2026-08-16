export type TempleUserCommand =

    | "OPEN_SURFACE"
    | "FOCUS_SURFACE"
    | "SELECT_SURFACE";



export interface TempleCommandBinding {

    command:TempleUserCommand;

    source:string;

    target:string;

}
