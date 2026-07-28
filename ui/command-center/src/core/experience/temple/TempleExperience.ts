import {
  awakeningRegistry
} from "../../awakening/runtime/AwakeningRegistry";


export interface TempleCharacterView {


  id:
  string;


  name:
  string;


  symbol:
  string;


  role:
  string;


  status:
  string;

}



export class TempleExperience {


  getCharacters():
  TempleCharacterView[] {


    return awakeningRegistry
      .getAll()
      .map(record => ({


        id:
        record.character.id,


        name:
        record.character.name,


        symbol:
        record.character.symbol,


        role:
        record.character.role,


        status:
        record.state


      }));

  }



  getTempleStatus(){


    return {

      name:
      "Thánh Điện Thần Bí",


      state:
      "ACTIVE",


      characters:
      this.getCharacters()

    };


  }


}



export const templeExperience =
new TempleExperience();