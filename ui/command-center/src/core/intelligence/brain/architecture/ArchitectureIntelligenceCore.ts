/**
 * MCK-BRAIN-ARCH-001.1
 *
 * Architecture Intelligence Core
 *
 * Brain Layer
 *
 * Responsibilities:
 *
 * - Receive observation from Mystic Eye
 * - Store architecture memory
 * - Build knowledge graph
 * - Predict drift
 * - Reason about action
 *
 */


import type { ArchitectureObservation } from "./observation/ArchitectureObservation";


import {
  ArchitectureMemory
}
from "./memory/ArchitectureMemory";


import {
  ArchitectureDriftPredictor
}
from "./prediction/ArchitectureDriftPredictor";


import {
  ArchitectureReasoner
}
from "./reasoning/ArchitectureReasoner";


import {
  ArchitectureKnowledgeMemory
}
from "./knowledge/ArchitectureKnowledgeMemory";



export class ArchitectureIntelligenceCore {



  private memory =
  new ArchitectureMemory();



  private predictor =
  new ArchitectureDriftPredictor();



  private reasoner =
  new ArchitectureReasoner();



  /**
   *
   * MCK-BRAIN-ARCH-001.1
   *
   * Long term architecture knowledge
   *
   */

  private knowledge =
  new ArchitectureKnowledgeMemory();





  process(

    observation: ArchitectureObservation

  )
  {



    /*
     *
     * 1.
     * Short term intelligence memory
     *
     */


    this.memory.remember(

      observation

    );





    /*
     *
     * 2.
     * Build Architecture Knowledge Graph Node
     *
     */


    this.knowledge.rememberNode({

      id:

      observation.sourceFile,



      name:

      observation.sourceFile
      .split("/")
      .pop()
      ??
      "unknown",



      path:

      observation.sourceFile,



      type:

      "FILE",



      healthHistory:

      [

        observation.health

      ],



      observationCount:

      1,



      createdAt:

      observation.observedAt,



      updatedAt:

      observation.observedAt


    });







    /*
     *
     * 3.
     * Retrieve historical health data
     *
     */


    const history =


    this.memory

    .findFileHistory(

      observation.sourceFile

    )

    .map(

      item => item.health

    );







    /*
     *
     * 4.
     * Predict architecture drift
     *
     */


    const prediction =


    this.predictor.predict(

      history

    );







    /*
     *
     * 5.
     * Brain reasoning
     *
     */


    const decision =


    this.reasoner.analyze(

      prediction.risk

    );







    /*
     *
     * 6.
     * Return intelligence result
     *
     */


    return {


      observation,



      prediction,



      decision,



      knowledge:

      this.knowledge.snapshot(),



      processedAt:

      new Date()

      .toISOString()


    };



  }




}
export default ArchitectureIntelligenceCore;