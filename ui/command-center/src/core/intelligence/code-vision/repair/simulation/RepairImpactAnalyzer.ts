import type {
  RepairProposal
} from "../RepairProposal";


export class RepairImpactAnalyzer {


  analyze(
    proposal: RepairProposal
  ) {

    const severity =
      proposal.severity;


    if(severity === "CRITICAL")
    {
      return {
        architectureImpact:
          "HIGH",

        runtimeImpact:
          "DANGER"
      };
    }


    if(severity === "HIGH")
    {
      return {
        architectureImpact:
          "MEDIUM",

        runtimeImpact:
          "WARNING"
      };
    }


    return {

      architectureImpact:
        "LOW",

      runtimeImpact:
        "SAFE"

    };

  }

}