export class MysticOSPhysicalSceneRuntime {



private scenes =
new Map<string,any>();



register(
scene:any
){

this.scenes.set(
scene.sceneId,
scene
);

}



resolve(
id:string
){

return this.scenes.get(id);

}



}
