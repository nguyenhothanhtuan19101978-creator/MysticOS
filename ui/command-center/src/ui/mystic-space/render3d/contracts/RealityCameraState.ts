export type RealityCameraMode =

    | "temple"
    | "explore"
    | "command";



export interface RealityCameraState {

    mode:RealityCameraMode;

    position:[

        number,

        number,

        number

    ];

    target:[

        number,

        number,

        number

    ];

}
