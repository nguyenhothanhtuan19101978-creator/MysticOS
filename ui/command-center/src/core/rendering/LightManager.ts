export class LightManager {


  private intensity = 1;



  setIntensity(
    value:number
  ){

    this.intensity =
      value;

  }



  getIntensity(){

    return this.intensity;

  }


}