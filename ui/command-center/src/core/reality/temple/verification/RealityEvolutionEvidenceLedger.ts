import type {
 RealityEvolutionEvidenceRecord
} from "./RealityEvolutionEvidenceRecord";


export class RealityEvolutionEvidenceLedger {


 private records:
 RealityEvolutionEvidenceRecord[]=[];


 add(
 record:RealityEvolutionEvidenceRecord
 ){

 this.records.push(record);

 }


 count(){

 return this.records.length;

 }

}
