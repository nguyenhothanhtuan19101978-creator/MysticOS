export type TempleSpaceState =
    | "DORMANT"
    | "ACTIVE"
    | "HIDDEN"
    | "EXPANDING";


export type TempleSpaceKind =
    | "TEMPLE"
    | "FOUNDER"
    | "MYSTICOS"
    | "FUTURE";


export interface TempleSpaceContract {


    id: string;


    name: string;


    kind: TempleSpaceKind;


    description?: string;


    position: {

        x: number;

        y: number;

        z?: number;

    };


    state: TempleSpaceState;


    expandable: boolean;


}