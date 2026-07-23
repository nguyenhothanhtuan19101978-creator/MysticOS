import type {
 Portal
} from "./Portal";


export interface WorldNode {


 id:string;


 title:string;


 icon:string;


 type:
 | "space"
 | "scene"
 | "room";


 scene:string;


 position:{
  x:number;
  y:number;
  z:number;
 };


 portals:Portal[];


}