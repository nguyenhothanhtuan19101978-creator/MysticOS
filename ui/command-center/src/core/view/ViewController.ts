// src/core/view/ViewController.ts


import type {
    ViewState
}
from "./ViewState";



export class ViewController {



private state:ViewState = {


    position:{

        x:0,

        y:0,

        z:0

    },


    rotation:{

        x:0,

        y:0,

        z:0

    },


    zoom:1,


    active:false


};





activate(){


    this.state.active = true;



    console.log(
        "👁 View Controller Activated"
    );


}





moveTo(
    x:number,
    y:number,
    z:number
){


    this.state.position = {

        x,

        y,

        z

    };


}





rotate(
    x:number,
    y:number,
    z:number
){


    this.state.rotation = {

        x,

        y,

        z

    };


}





setZoom(
    zoom:number
){


    this.state.zoom = zoom;


}





getState(){


    return this.state;


}


}