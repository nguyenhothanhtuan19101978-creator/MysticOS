// src/core/view/ViewState.ts


export interface ViewState {


    position:{

        x:number;

        y:number;

        z:number;

    };



    rotation:{

        x:number;

        y:number;

        z:number;

    };



    zoom:number;



    active:boolean;


}