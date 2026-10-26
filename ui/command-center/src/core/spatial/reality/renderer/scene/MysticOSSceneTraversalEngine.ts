export class MysticOSSceneTraversalEngine {


walk(
node:{ id: unknown; children: Array<Record<string, unknown>>; visible: boolean }
){

return {


nodeId:
node.id,


children:
node.children,


visible:
node.visible


};


}


}
