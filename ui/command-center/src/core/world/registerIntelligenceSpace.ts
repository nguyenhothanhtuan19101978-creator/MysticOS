import {
 worldGraph
}
from "./WorldGraph";


import {
 IntelligenceSpace
}
from "./IntelligenceSpace";



export function
registerIntelligenceSpace(){


 worldGraph.addNode(
  IntelligenceSpace
 );


 console.log(
  "🧠 Intelligence Space Registered"
 );


}