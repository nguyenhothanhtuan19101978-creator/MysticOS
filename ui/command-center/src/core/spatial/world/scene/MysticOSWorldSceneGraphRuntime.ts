import type {
MysticOSWorldSceneNodeContract
}
from "./MysticOSWorldSceneNodeContract";


export class MysticOSWorldSceneGraphRuntime {


private nodes =
new Map<
string,
MysticOSWorldSceneNodeContract
>();



register(
node:MysticOSWorldSceneNodeContract
){

this.nodes.set(
node.id,
node
);

}



attach(
parentId:string,
childId:string
){

const parent =
this.nodes.get(parentId);


if(!parent){

return;

}


parent.children.push(
childId
);


}



get(
id:string
){

return this.nodes.get(id);

}



all(){

return Array.from(
this.nodes.values()
);

}


}
