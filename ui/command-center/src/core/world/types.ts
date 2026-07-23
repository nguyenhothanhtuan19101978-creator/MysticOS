export interface WorldPosition {

  x:number;

  y:number;

  z:number;

}


export interface WorldNode {

  id:string;

  title:string;

  icon:string;

  type:string;

  description?:string;

  scene:string;

  position:WorldPosition;

  portals:string[];

}


export interface WorldEdge {

  from:string;

  to:string;

  relation:string;

}