interface Props {

 mission:string;

}


export function FounderMissionPanel(
{
 mission
}:Props
){

 return (

  <div>

   <h2>
    Founder Mission
   </h2>

   <p>
    {mission}
   </p>

  </div>

 );

}

