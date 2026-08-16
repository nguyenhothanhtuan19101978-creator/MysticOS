export type TempleGestureEvent =

    | "MOUSE_ENTER"
    | "MOUSE_LEAVE"
    | "CLICK"
    | "KEY_ENTER"
    | "SPACE";



export interface TempleGestureCommand {

    surfaceId:string;

    command:
        "FOCUS"
        |
        "OPEN"
        |
        "SELECT";

}
