export type CharacterLifecycleState =

  | "DORMANT"

  | "AWAKENING"

  | "ACTIVE"

  | "SUSPENDED"

  | "ARCHIVED";



export class CharacterLifecycle {


  private states:
  Map<string, CharacterLifecycleState>
  =
  new Map();



  register(
    characterId:string
  ){

    if(
      this.states.has(characterId)
    ){

      return;

    }


    this.states.set(
      characterId,
      "DORMANT"
    );

  }



  awaken(
    characterId:string
  ){

    this.states.set(
      characterId,
      "AWAKENING"
    );


    this.states.set(
      characterId,
      "ACTIVE"
    );

  }



  suspend(
    characterId:string
  ){

    this.states.set(
      characterId,
      "SUSPENDED"
    );

  }



  archive(
    characterId:string
  ){

    this.states.set(
      characterId,
      "ARCHIVED"
    );

  }



  getState(
    characterId:string
  ){

    return this.states.get(
      characterId
    );

  }



  getAll(){

    return Array.from(
      this.states.entries()
    );

  }

}


export const characterLifecycle =
new CharacterLifecycle();