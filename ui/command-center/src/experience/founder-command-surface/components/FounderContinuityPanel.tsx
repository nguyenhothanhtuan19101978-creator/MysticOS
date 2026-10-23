interface Props {

 signal?:string;

}


export function FounderContinuityPanel(
{
 signal
}:Props
){

 return (

  <div>

   <h2>
    Continuity
   </h2>

   <p>
    {
      signal ??
      "INITIAL"
    }
   </p>

  </div>

 );

}

