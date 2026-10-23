export class MysticOSSpatialSurfaceOutputAdapter {


output(
frame:any
){

return {


frame,


surface:
"spatial-render-surface",


ready:true


};


}


}
