
import type {
TempleLearningExperience
}
from "./TempleLearningExperience";


export class TempleCivilizationLearningEngine {



learn(
experience:TempleLearningExperience
){


return {


learned:
experience.success,


growth:
Math.min(
experience.impact,
1
),


timestamp:
Date.now()


};


}


}

