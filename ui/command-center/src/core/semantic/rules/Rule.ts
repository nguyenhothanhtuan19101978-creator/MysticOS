import type { VisionObject }
from "../../vision/pipeline/VisionObject";

import type { SemanticResult }
from "../SemanticTypes";

export interface Rule {

    match(
        object: VisionObject
    ): boolean;

    resolve(
        object: VisionObject
    ): SemanticResult;

}