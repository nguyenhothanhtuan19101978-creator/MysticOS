import {
 knowledgeGraph
}
from "./graph/KnowledgeGraph";



export function registerIntelligence(){



 knowledgeGraph.addEntity({

  id:
  "company-mystic",


  type:
  "company",


  name:
  "MysticOS"

 });



 knowledgeGraph.addEntity({

  id:
  "ai-core",


  type:
  "department",


  name:
  "AI Core Department"

 });



 knowledgeGraph.addRelationship({

  id:
  "rel-001",


  from:
  "company-mystic",


  to:
  "ai-core",


  type:
  "owns",


  weight:
  1

 });



}