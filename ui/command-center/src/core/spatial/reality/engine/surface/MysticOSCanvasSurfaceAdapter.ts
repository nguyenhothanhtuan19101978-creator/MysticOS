export class MysticOSCanvasSurfaceAdapter {



attach(
element:unknown
){

return {


element,


type:
"canvas-surface",


attached:true


};


}



detach(){

return {


attached:false


};


}


}
