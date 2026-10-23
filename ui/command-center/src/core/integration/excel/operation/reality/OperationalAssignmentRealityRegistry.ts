import type {
 OperationalAssignmentRealityState
}
from "./contracts/OperationalAssignmentRealityContract";


export class OperationalAssignmentRealityRegistry {


 private states:
 OperationalAssignmentRealityState[]=[];


 synchronize(
  state:OperationalAssignmentRealityState
 ){

  const index =
   this.states.findIndex(
    item =>
     item.assignmentId === state.assignmentId
   );


  if(index >=0){

    this.states[index]=state;

  }
  else{

    this.states.push(state);

  }

 }


 getRealityState(
  assignmentId:string
 ){

  return this.states.find(
   item =>
    item.assignmentId===assignmentId
  );

 }


}
