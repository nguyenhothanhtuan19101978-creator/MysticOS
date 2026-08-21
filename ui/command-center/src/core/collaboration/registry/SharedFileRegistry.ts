export interface SharedFile {


 id:string;


 owner:string;


 path:string;


 sharedWith:string[];


 createdAt:string;


}



export class SharedFileRegistry {



 private files:SharedFile[]=[];



 register(
   file:SharedFile
 ){

   this.files.push(file);

 }



 findByMember(
   member:string
 ){

   return this.files.filter(

     f =>
       f.sharedWith.includes(member)

   );

 }


}