/**
 * MCK-EYE-004.2
 *
 * Drift Trend Analyzer
 */


export class DriftTrendAnalyzer {



 calculateTrend(
  history:number[]
 )
 {


  if(history.length < 2){

   return 0;

  }



  const first =
  history[0];


  const last =
  history[
   history.length-1
  ];



  return last-first;


 }



 predictHealth(
  history:number[]
 )
 {


  const trend =
  this.calculateTrend(
   history
  );



  const current =
  history[
   history.length-1
  ];



  return Math.max(

   0,

   Math.min(

    100,

    current + trend

   )

  );


 }



}