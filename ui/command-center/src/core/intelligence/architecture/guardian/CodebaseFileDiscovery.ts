import fs from "node:fs";
import path from "node:path";


export function discoverSourceFiles(
 root:string
){

 const result:string[]=[];


 function walk(dir:string){

   for(
    const entry of fs.readdirSync(dir)
   ){

    const full =
      path.join(dir,entry);


    if(
      fs.statSync(full).isDirectory()
    ){

      walk(full);

    }
    else if(
      full.endsWith(".tsx") ||
      full.endsWith(".ts")
    ){

      result.push(full);

    }

   }

 }


 walk(root);

 return result;

}