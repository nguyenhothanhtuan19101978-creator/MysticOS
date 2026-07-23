import {
 votingEngine
}
from "./VotingEngine";



export function registerCouncil(){



 const result =
 votingEngine.calculateConsensus([


  {

   memberId:
   "knowledge-agent",

   decisionId:
   "decision-001",

   choice:
   "Enterprise AI",

   confidence:
   90,

   reasoning:
   "Market potential"

  },


  {

   memberId:
   "strategy-agent",

   decisionId:
   "decision-001",

   choice:
   "Enterprise AI",

   confidence:
   85,

   reasoning:
   "Long term growth"

  }



 ]);



 console.log(
  "🏛 Council Consensus:",
  result
 );


}