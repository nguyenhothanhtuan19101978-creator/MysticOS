import type {
  RepairProposal
} from "../RepairProposal";


import type {
  RepairSimulationResult
} from "./RepairSimulationResult";


import {
  RepairImpactAnalyzer
} from "./RepairImpactAnalyzer";



export class RepairSimulationEngine {


  private analyzer =
    new RepairImpactAnalyzer();



  simulate(
    proposal: RepairProposal
  ): RepairSimulationResult {


    const impact =
      this.analyzer.analyze(
        proposal
      );


    return {

      proposalId:
        proposal.id,


      success:
        true,


      architectureImpact:
        impact.architectureImpact,


      runtimeImpact:
        impact.runtimeImpact,


      affectedLayers:
        [
          "Temple",
          "Spatial Runtime",
          "Reality Binding"
        ],


      explanation:
        "Simulation completed without applying changes"

    };

  }

}