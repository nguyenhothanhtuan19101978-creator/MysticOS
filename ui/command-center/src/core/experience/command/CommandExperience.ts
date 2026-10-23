import {
  templeExperience
} from "../temple/TempleExperience";


import {
  templeRegistry
} from "../temple/TempleRegistry";


import type {
  CommandTempleView
} from "./CommandViewModel";



export class CommandExperience {


  getCommandView():

  CommandTempleView {


    const temple =
    templeExperience.getTempleStatus();



    return {


      title:
      temple.name,


      state:
      temple.state,


      characters:
      temple.characters.map(
        character => ({

          id:
          character.id,


          name:
          character.name,


          symbol:
          character.symbol,


          role:
          character.role,


          status:
          character.status

        })
      ),



      areas:
      templeRegistry
      .getAll()
      .map(area => ({

        id:
        area.id,


        name:
        area.name,


        symbol:
        area.symbol,


        status:
        area.status

      }))

    };

  }

}



export const commandExperience =
new CommandExperience();