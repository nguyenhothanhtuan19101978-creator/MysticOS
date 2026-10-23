export class MysticOSRendererFeedbackProjection {



project(
observation: unknown,
decision: unknown
){

return {


observation,
decision,


state:
"feedback-loop-active"


};


}


}
