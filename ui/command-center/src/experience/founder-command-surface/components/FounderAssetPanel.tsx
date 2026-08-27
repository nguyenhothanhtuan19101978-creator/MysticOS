import type { FounderAsset } from "../model/FounderCommandModel";


interface Props {

 assets: FounderAsset[];

}


export function FounderAssetPanel(
{
 assets
}:Props
){

 return (

  <div>

   <h2>
    Assets
   </h2>


   {
    assets.map(
      asset => (

       <div key={asset.id}>

        {asset.name}

        {" - "}

        {asset.status}

       </div>

      )
    )
   }

  </div>

 );

}



