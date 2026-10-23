export class MysticOSTempleIdentityProjection {



project(
binding:any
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
