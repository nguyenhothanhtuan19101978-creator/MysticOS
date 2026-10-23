export class MysticOSCanvasSurfaceAdapter {



attach(
element:any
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
