export class VisualCorrectionRuntime {


reviewers=[];


constructor(){

this.reviewers=[

new UIArchitectVisualReviewer(),

new RealityArchitectVisualReviewer()

];

}


execute(snapshot:any){


return this.reviewers.map(

reviewer =>

reviewer.review(snapshot)

);


}


}

