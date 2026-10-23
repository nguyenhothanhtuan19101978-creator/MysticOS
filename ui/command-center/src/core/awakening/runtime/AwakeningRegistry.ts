import type {
  CharacterIdentity
} from "../identity/CharacterIdentity";


import type {
  CharacterLifecycleState
} from "./CharacterLifecycle";


import type {
  AwakeningEvent
} from "./AwakeningEvent";



export interface AwakenedCharacterRecord {


  character:
  CharacterIdentity;



  state:
  CharacterLifecycleState;



  activatedAt:
  number;



  events:
  AwakeningEvent[];

}



export class AwakeningRegistry {


  private records:
  Map<string, AwakenedCharacterRecord>
  =
  new Map();



  register(
    character: CharacterIdentity
  ){

    if(
      this.records.has(character.id)
    ){

      return;

    }



    this.records.set(
      character.id,
      {

        character,

        state:
        "DORMANT",

        activatedAt:
        0,

        events:
        []

      }
    );

  }



  awaken(
    characterId:string,
    event:AwakeningEvent
  ){

    const record =
    this.records.get(
      characterId
    );


    if(!record){

      return;

    }



    record.state =
    "ACTIVE";


    record.activatedAt =
    Date.now();


    record.events.push(
      event
    );

  }



  updateState(
    characterId:string,
    state:CharacterLifecycleState
  ){

    const record =
    this.records.get(
      characterId
    );


    if(record){

      record.state =
      state;

    }

  }



  get(
    characterId:string
  ){

    return this.records.get(
      characterId
    );

  }



  getAll(){

    return Array.from(
      this.records.values()
    );

  }

}



export const awakeningRegistry =
new AwakeningRegistry();