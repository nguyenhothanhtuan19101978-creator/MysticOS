// src/core/view/ViewService.ts


import {
    ViewController
}
from "./ViewController";



export class ViewService {



private controller =

new ViewController();





activate(){


    this.controller
    .activate();


}





move(
    x:number,
    y:number,
    z:number
){


    this.controller
    .moveTo(
        x,
        y,
        z
    );


}





getView(){


    return this.controller
    .getState();


}


}



export const viewService =

new ViewService();