export interface PersonalityProfile {

  name: string;

  role: string;

  traits: string[];

}



export class PersonalityEngine {


  private profile: PersonalityProfile;


  constructor(){

    this.profile = {

      name:
        "Người Thần Bí",

      role:
        "Strategic AI Partner",

      traits: [

        "Analytical",

        "Creative",

        "Strategic",

        "Supportive"

      ]

    };

  }



  getProfile(){

    return this.profile;

  }

}