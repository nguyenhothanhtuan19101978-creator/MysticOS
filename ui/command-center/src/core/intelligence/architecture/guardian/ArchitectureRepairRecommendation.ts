/**
 * MCK-ARCHITECTURE-GUARDIAN-002.9
 *
 * Autonomous Architecture Repair Recommendation
 *
 */


import {
  ConstitutionViolation
}
from "./ArchitectureConstitutionValidator";



export interface ArchitectureRepairRecommendation {


  rule:string;


  severity:
    | "LOW"
    | "MEDIUM"
    | "HIGH";


  source:string;


  target:string;


  problem:string;


  recommendation:string;


  action:
    | "REVIEW_IMPORT"
    | "MOVE_MODULE"
    | "CREATE_ADAPTER"
    | "ISOLATE_DEPENDENCY";


}




export class ArchitectureRepairRecommendationEngine {



  generate(

    violations:
      ConstitutionViolation[]

  ):
    ArchitectureRepairRecommendation[] {



    return violations.map(

      violation => {



        let severity:
          ArchitectureRepairRecommendation["severity"];



        let action:
          ArchitectureRepairRecommendation["action"];



        let recommendation:string;




        /*
         *
         * Brain importing UI
         *
         */


        if(

          violation.source ===
          "mystic-brain"

          &&
          
          violation.target ===
          "ui-system"

        ){

          severity =
            "HIGH";


          action =
            "ISOLATE_DEPENDENCY";


          recommendation =
`
Move UI dependency out of Mystic Brain.

Create an adapter boundary:

Brain
 |
 v
Interface Contract
 |
 v
UI Adapter
`;

        }




        /*
         *
         * Reality importing Brain
         *
         */


        else if(

          violation.source ===
          "reality-3d"

          &&

          violation.target ===
          "mystic-brain"

        ){

          severity =
            "HIGH";


          action =
            "CREATE_ADAPTER";


          recommendation =
`
Remove Brain dependency from Reality renderer.

Use Runtime Event Contract instead.
`;

        }





        else {


          severity =
            "MEDIUM";


          action =
            "REVIEW_IMPORT";


          recommendation =
`
Review dependency direction.

Ensure module follows MysticOS Constitution.
`;

        }





        return {


          rule:
            violation.rule,


          severity,


          source:
            violation.source,


          target:
            violation.target,


          problem:
            violation.message,


          recommendation,


          action


        };


      }

    );


  }


}