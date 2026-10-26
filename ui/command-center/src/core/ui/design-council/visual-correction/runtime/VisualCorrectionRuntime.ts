import { UIArchitectVisualReviewer } from "../council/UIArchitectVisualReviewer";
import { RealityArchitectVisualReviewer } from "../council/RealityArchitectVisualReviewer";
export class VisualCorrectionRuntime {


reviewers=[];


constructor(){

this.reviewers=[

new UIArchitectVisualReviewer(),

new RealityArchitectVisualReviewer()

];

}


execute(snapshot: unknown){


return this.reviewers.map(

reviewer =>

reviewer.review(snapshot)

);


}


}

