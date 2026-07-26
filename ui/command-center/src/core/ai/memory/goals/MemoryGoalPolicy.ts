import type {
 MemoryDecision
}
from "../decision/MemoryDecision";



export class MemoryGoalPolicy {



 generateDescription(
  decision:MemoryDecision
 ):string {


  switch(
   decision.action
  ){


   case "REINFORCE":

    return (
     "Strengthen and preserve valuable memory"
    );



   case "DECAY":

    return (
     "Reduce influence of outdated memory"
    );



   case "PROMOTE":

    return (
     "Transform memory into higher intelligence insight"
    );



   case "IGNORE":

    return (
     "No learning action required"
    );



  }


 }



 priority(
  decision:MemoryDecision
 ):number {


  switch(
   decision.action
  ){


   case "PROMOTE":

    return 1;



   case "REINFORCE":

    return 0.8;



   case "DECAY":

    return 0.5;



   case "IGNORE":

    return 0.1;



  }


 }


}