export class OperationalAssignmentEvidenceBuilder {


 create(
  assignmentId:string,
  action:string,
  details:string
 ){

  return {

   id:
    crypto.randomUUID(),

   assignmentId,

   action,

   source:
    "FOUNDER",

   timestamp:
    new Date().toISOString(),

   details

  };

 }


}