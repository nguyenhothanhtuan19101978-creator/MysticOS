import type {
MysticOSSceneNodeContract
}
from "./MysticOSSceneNodeContract";


export class MysticOSSceneGraphRuntime {



private nodes =
new Map<string,MysticOSSceneNodeContract>();



register(
node:MysticOSSceneNodeContract
){

this.nodes.set(
node.id,
node
);

}



attach(
parent:string,
child:string
){

const node =
this.nodes.get(parent);


if(!node)
return;


node.children.push(
child
);

}



resolve(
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
