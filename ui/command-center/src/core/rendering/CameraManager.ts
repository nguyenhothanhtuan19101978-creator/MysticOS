export class CameraManager {


  private position = {

    x:0,
    y:0,
    z:0

  };



  move(
    x:number,
    y:number,
    z:number
  ){

    this.position = {

      x,
      y,
      z

    };

  }



  getPosition(){

    return this.position;

  }


}