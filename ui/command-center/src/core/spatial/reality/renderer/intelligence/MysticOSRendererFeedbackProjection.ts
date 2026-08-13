export class MysticOSRendererFeedbackProjection {



project(
observation:any,
decision:any
){

return {


observation,
decision,


state:
"feedback-loop-active"


};


}


}
