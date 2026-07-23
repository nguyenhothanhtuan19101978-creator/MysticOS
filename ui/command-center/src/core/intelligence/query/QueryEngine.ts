import {
 knowledgeGraph
}
from "../graph/KnowledgeGraph";


import type {
 Query
} from "./Query";


import type {
 Insight
} from "./Insight";



class QueryEngine {



 execute(
  query:Query
 ):Insight {



  const entities =
   knowledgeGraph
   .getEntities()
   .filter(

    entity =>

    entity.name
    .toLowerCase()
    .includes(
     query.keyword
     .toLowerCase()
    )

   );



  return {


   queryId:
    query.id,


   summary:
    `Found ${entities.length} matching entities`,


   confidence:
    entities.length > 0
    ? 90
    : 20,


   data:
    entities,


   createdAt:
    Date.now()


  };


 }



}



export const queryEngine =
 new QueryEngine();