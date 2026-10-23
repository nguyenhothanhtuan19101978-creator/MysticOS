import type {
  ArchitectureDecisionRecord,
} from "./ArchitectureDecisionMemoryContract";


export class ArchitectureDecisionMemoryStore {


 private records:
   ArchitectureDecisionRecord[] = [];



 remember(
  record:
   ArchitectureDecisionRecord,
 ) {

  this.records.push(record);

  return record;

 }



 queryByModule(
  module:
   string,
 ) {

  return this.records.filter(

   record =>
    record.affectedModules.includes(module)

  );

 }



 getAll(){

  return [
   ...this.records,
  ];

 }


}