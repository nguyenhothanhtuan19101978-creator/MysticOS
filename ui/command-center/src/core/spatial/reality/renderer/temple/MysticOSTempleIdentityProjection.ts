export class MysticOSTempleIdentityProjection {



project(
binding:{ identity: string; sceneId: string }
){

return {


identity:
binding.identity,


scene:
binding.sceneId,


state:
"temple-render-ready"


};


}


}
