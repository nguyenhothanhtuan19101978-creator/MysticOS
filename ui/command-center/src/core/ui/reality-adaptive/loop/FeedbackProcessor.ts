export class FeedbackProcessor {


process(feedback:{ issue: unknown }){


return {


issue:
feedback.issue,


analysis:
"Reality mismatch detected",


next:
"CREATE_ADAPTATION"


};


}


}
