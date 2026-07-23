import {
 intelligenceConnector
}
from "../../core/intelligence/connector";

import InsightFeed
from "./InsightFeed";

export default function IntelligencePanel(){

 const state =
  intelligenceConnector.refresh();



 return (

  <section>

   <h2>
    🧠 Intelligence Center
   </h2>


   <div>

    <p>
     System Health:
     {
      state.overview?.systemHealth
      ?? 0
     }%
    </p>


    <p>
     Intelligence Score:
     {
      state.overview?.intelligenceScore
      ?? 0
     }%
    </p>


    <p>
     Active Risks:
     {
      state.overview?.activeRisks
      ?? 0
     }
    </p>


    <p>
     Opportunities:
     {
      state.overview?.opportunities
      ?? 0
     }
    </p>


   </div>


  </section>

 );
 <InsightFeed />

}