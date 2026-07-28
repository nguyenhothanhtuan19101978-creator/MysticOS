interface Props {


 areas:
 {
  id:string;
  name:string;
  symbol:string;
  status:string;
 }[];

}



export function TempleMap(
{
 areas
}:Props
){


 return (

  <section>

   <h2>
    🏛 Không gian Thánh Điện
   </h2>


   {
    areas.map(
      area => (

        <div key={area.id}>

          {area.symbol}
          {" "}
          {area.name}

        </div>

      )
    )
   }


  </section>

 );

}