export type TempleSpaceState =
    | "DORMANT"
    | "ACTIVE"
    | "HIDDEN"
    | "EXPANDING";


export interface TempleSpaceContract {

    id: string;


    name: string;


    description?: string;


    position: {

        x: number;

        y: number;

        z?: number;

    };


    state: TempleSpaceState;


    expandable?: boolean;

}