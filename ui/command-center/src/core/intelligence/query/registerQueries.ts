import {
 queryEngine
}
from "./QueryEngine";



export function registerQueries(){


 const result =
 queryEngine.execute({

  id:
  "query-001",


  type:
  "entity",


  keyword:
  "AI",


  createdAt:
  Date.now()


 });



 console.log(
  "🔎 Intelligence Insight:",
  result
 );


}