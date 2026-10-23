import {
  awakeningRuntime
} from "./runtime/AwakeningRuntime";


export class AwakeningService {


  start(){

    awakeningRuntime.start();

  }



  getStatus(){

    return {

      awakened:
      awakeningRuntime.isAwakened(),


      characters:
      awakeningRuntime.getCharacters()

    };

  }

}


export const awakeningService =
new AwakeningService();