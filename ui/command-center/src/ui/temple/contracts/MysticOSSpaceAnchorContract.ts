export type MysticOSSpaceAnchorType =

    | "CORE"

    | "CHAMBER"

    | "PORTAL";



export interface MysticOSSpaceAnchorContract {


    id:

        string;



    type:

        MysticOSSpaceAnchorType;



    name:

        string;



    active:

        boolean;



}