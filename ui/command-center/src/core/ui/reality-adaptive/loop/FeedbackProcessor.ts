export class FeedbackProcessor {


process(feedback:any){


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
