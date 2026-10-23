/**
 * MCK-EYE-003.4.1
 *
 * Unified Artifact Reality Scanner
 */


import {
 EmptyArtifactDetector
}
from "./EmptyArtifactDetector";


import {
 PlaceholderDetector
}
from "./PlaceholderDetector";


import {
 ExportRealityDetector
}
from "./ExportRealityDetector";


import {
 SemanticArtifactDetector
}
from "./SemanticArtifactDetector";



export class ArtifactIntegrityScanner {



 private empty =
 new EmptyArtifactDetector();



 private placeholder =
 new PlaceholderDetector();



 private export =
 new ExportRealityDetector();



 private semantic =
 new SemanticArtifactDetector();




 scan(
  file:string
 )
 {


  const issues=[];



  const emptyIssue =
  this.empty.detect(file);


  if(emptyIssue)
  issues.push(emptyIssue);



  const placeholderIssue =
  this.placeholder.detect(file);


  if(placeholderIssue)
  issues.push(placeholderIssue);



  const exportIssue =
  this.export.detect(file);


  if(exportIssue)
  issues.push(exportIssue);



  const semanticIssues =
  this.semantic.detect(file);



  issues.push(
   ...semanticIssues
  );



  return {


   file,


   healthy:
   issues.length===0,


   issues


  };


 }



}