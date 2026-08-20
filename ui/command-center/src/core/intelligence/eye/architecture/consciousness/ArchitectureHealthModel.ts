/**
 * MCK-EYE-004
 *
 * Architecture Health Model
 */


import type { ArchitectureState } from "./ArchitectureState";



export class ArchitectureHealthModel {



 calculate(
  state:ArchitectureState
 )
 {


 const score =

 (
  state.stability
  +
  state.maintainability
  -
  state.complexity
 )
 /
 2;



 return Math.max(
  0,
  Math.min(
   100,
   score
  )
 );


 }



}