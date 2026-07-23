import {
 intelligenceConnector
}
from "../../core/intelligence/connector";


export default function InsightFeed(){


 const state =
  intelligenceConnector.getState();



 return (

  <section>


   <h3>
    💡 Strategic Insights
   </h3>


   {
    state.insights.length === 0

    ?

    <p>
     No insights detected
    </p>


    :

    state.insights.map(
     insight => (

      <div
       key={insight.id}
      >

       <strong>
        {insight.type}
       </strong>


       <p>
        {insight.title}
       </p>


       <small>
        Confidence:
        {insight.confidence}%
       </small>


      </div>

     )
    )

   }


  </section>

 );


}