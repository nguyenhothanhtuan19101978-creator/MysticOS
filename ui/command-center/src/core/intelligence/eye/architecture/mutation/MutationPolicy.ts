/**
 * MCK-EYE-003.7.1
 *
 * Mutation Governance Policy
 */


export class MutationPolicy {



 validate(
  file:string
 )
 {


  const blocked=[

   "node_modules",

   ".git",

   "package-lock.json"

  ];



  return !blocked.some(
   item =>
   file.includes(item)
  );


 }



}