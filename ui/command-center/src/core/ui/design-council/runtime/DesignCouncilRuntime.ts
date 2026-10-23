import {
UIArchitect
}
from "../members/UIArchitect";


import {
RealityArchitect
}
from "../members/RealityArchitect";


import {
MysticEyesReviewer
}
from "../members/MysticEyesReviewer";


import {
CouncilDecisionEngine
}
from "../decision/CouncilDecisionEngine";


export class DesignCouncilRuntime {


ui =
new UIArchitect();


reality =
new RealityArchitect();


eyes =
new MysticEyesReviewer();


decision =
new CouncilDecisionEngine();



review(issue:string){


const reviews=[

this.ui.review(issue),

this.reality.review(issue),

this.eyes.review(issue)

];


return {


reviews,


decision:

this.decision.decide(
reviews
)


};


}


}
