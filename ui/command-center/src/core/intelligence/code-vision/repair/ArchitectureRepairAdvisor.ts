import type {
  RepairProposal
} from "./RepairProposal";


import type {
  RepairEvidence
} from "./RepairEvidence";


import {
  RepairStrategy
} from "./RepairStrategy";


export interface ArchitectureIssue {

  type:string;

  file:string;

  symbol?:string;

  description:string;

}



export class ArchitectureRepairAdvisor {


  analyze(
    issues:ArchitectureIssue[]
  ):RepairProposal[] {


    return issues.map(
      issue => this.createProposal(issue)
    );

  }



  private createProposal(
    issue:ArchitectureIssue
  ):RepairProposal {


    const evidence:RepairEvidence = {

      file:issue.file,

      symbol:issue.symbol,

      description:issue.description,

      detectedPattern:issue.type,

      expectedPattern:
        "Respect architecture boundary"

    };



    return {


      id:
        `repair-${Date.now()}`,

      description:
        issue.description,


      targetFile:
        issue.file,


      operation:
        "CREATE_ADAPTER",


      issue:
        "DEPENDENCY_VIOLATION",


      strategy:
        RepairStrategy.CREATE_ADAPTER,


      severity:
        "HIGH",


      summary:
        `Repair recommendation generated for ${issue.file}`,



      evidence:[
        evidence
      ],



      confidence:{
        score:92,
        level:"HIGH"
      },



      riskScore:
        35,


      impactLevel:
        "MEDIUM",



      approved:false

    };

  }

}
