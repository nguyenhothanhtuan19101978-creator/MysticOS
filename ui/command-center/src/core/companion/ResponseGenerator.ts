import {
  PersonalityEngine
} from "./PersonalityEngine";



export class ResponseGenerator {


  private personality:
    PersonalityEngine;



  constructor(
    personality: PersonalityEngine
  ){

    this.personality =
      personality;

  }



  generate(
    input: string
  ){

    const identity =
      this.personality
        .getProfile()
        .name;



    return {

      speaker:
        identity,

      message:
        `Tôi đã nhận được: ${input}`

    };

  }

}