import {
 memoryStore
}
from "../MemoryStore";


import {
 MemoryEvaluator
}
from "./MemoryEvaluator";


import {
 MemoryReinforcer
}
from "./MemoryReinforcer";


import {
 MemoryDecayEngine
}
from "./MemoryDecayEngine";


import type {
 MemoryRecord
}
from "../MemoryRecord";



export class MemoryEvolutionEngine {



 private evaluator =
  new MemoryEvaluator();



 private reinforcer =
  new MemoryReinforcer();



 private decay =
  new MemoryDecayEngine();





 evolve(
  agentId:string
 ):MemoryRecord[] {



  const memories =

   memoryStore
   .getByAgent(
    agentId
   );



  return memories.map(

   memory => {



    const score =

     this.evaluator
     .evaluate(
      memory
     );



    let evolved = {


     ...memory,


     importance:
      score


    };



    if(
     score > 0.8
    ){

     evolved =
      this.reinforcer
      .reinforce(
       evolved
      );

    }



    evolved =
     this.decay
     .decay(
      evolved
     );



    return evolved;


   }

  );


 }



}