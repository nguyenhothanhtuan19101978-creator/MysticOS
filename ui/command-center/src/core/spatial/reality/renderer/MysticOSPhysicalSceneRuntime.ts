export class MysticOSPhysicalSceneRuntime {



private scenes =
new Map<string,unknown>();



register(
scene:{ sceneId: string }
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
