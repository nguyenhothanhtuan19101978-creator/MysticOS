/**
 * MCK-ARCHITECTURE-GUARDIAN-002.8
 *
 * Constitution Validator
 *
 */


import {

 ArchitectureRule,
 MYSTICOS_CONSTITUTION

}
from "./ArchitectureConstitution";




export interface ConstitutionViolation {


 rule:string;


 source:string;


 target:string;


 message:string;


}




export class ArchitectureConstitutionValidator {



 validate(

   nodes:any[]

 ):


 ConstitutionViolation[] {



   const violations:
    ConstitutionViolation[] = [];




   for(
    const node of nodes
   ){



    const domain =
      node.layer
      ??
      node.domain;



    const dependencies =
      node.dependencies
      ??
      [];





    const rules =
      MYSTICOS_CONSTITUTION
      .filter(

        rule =>
          rule.from === domain

      );





    for(
      const rule of rules
    ){



      for(
        const forbidden
        of rule.forbidden
      ){



        const violated =
          dependencies.some(

            (dep:string)=>

              dep.includes(
                forbidden
              )

          );




        if(violated){


          violations.push({

            rule:
              rule.id,


            source:
              domain,


            target:
              forbidden,


            message:
              rule.description


          });


        }


      }


    }


   }





   return violations;


 }



}