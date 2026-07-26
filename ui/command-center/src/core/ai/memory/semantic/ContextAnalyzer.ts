export interface MemoryContext {


 keywords:string[];

 intent:string;


}



export class ContextAnalyzer {



 analyze(
  query:string
 ):MemoryContext {



  const words =

   query

   .toLowerCase()

   .replace(
    /[^\w\s]/g,
    ""
   )

   .split(
    /\s+/
   )

   .filter(
    word =>
     word.length > 2
   );



  let intent =
   "general_recall";



  if(

   words.includes("learn")
   ||
   words.includes("học")
   ||
   words.includes("experience")

  ){

   intent =
    "retrieve_experience";

  }



  if(

   words.includes("knowledge")
   ||
   words.includes("kiến")
   ||
   words.includes("thức")

  ){

   intent =
    "retrieve_knowledge";

  }



  return {

   keywords:
    words,


   intent

  };


 }


}