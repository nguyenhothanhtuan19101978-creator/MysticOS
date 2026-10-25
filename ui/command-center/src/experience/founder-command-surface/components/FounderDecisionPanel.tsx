interface Props {

 decision?:string;

}


export function FounderDecisionPanel(
{
 decision
}:Props
){

 return (

  <div>

   <h2>
    Current Decision
   </h2>

   <p>
    {
      decision ??
      "No active decision"
    }
   </p>

  </div>

 );

}

