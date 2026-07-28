import {
  awakenCharacters
} from "../characters/CharacterBootstrap";


import {
  identityRegistry
} from "../identity/IdentityRegistry";


export class AwakeningRuntime {


  private awakened =
  false;



  start(){

    if(this.awakened){

      return;

    }


    awakenCharacters();


    this.awakened =
    true;

  }



  getCharacters(){

    return identityRegistry.getAll();

  }



  isAwakened(){

    return this.awakened;

  }

}


export const awakeningRuntime =
new AwakeningRuntime();