import fs from "node:fs";

import type {
 UiSpatialComposition
} from "./UiSpatialComposition";


export function writeSpatialCompositionReport(
 data:UiSpatialComposition[]
){

 const output={
   generatedAt:new Date().toISOString(),
   totalArtifacts:data.length,
   zones:
     data.reduce(
       (acc,item)=>{
        acc[item.zone] ??= [];
        acc[item.zone].push(item.artifact);
        return acc;
       },
       {} as Record<string,string[]>
     )
 };

 fs.mkdirSync(
   "reports",
   {recursive:true}
 );

 fs.writeFileSync(
   "reports/ui-spatial-composition-map.json",
   JSON.stringify(output,null,2)
 );

 return output;
}