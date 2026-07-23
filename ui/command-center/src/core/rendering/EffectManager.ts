export class EffectManager {


  private effects:string[] = [];



  add(
    effect:string
  ){

    this.effects.push(
      effect
    );

  }



  remove(
    effect:string
  ){

    this.effects =
      this.effects.filter(
        e=>e!==effect
      );

  }



  list(){

    return this.effects;

  }


}