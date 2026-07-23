import type { Rule } from "./Rule";
import type { VisionObject } from "../../vision/pipeline/VisionObject";
import type { SemanticResult } from "../SemanticTypes";

export class ButtonRule implements Rule {

    match(object: VisionObject): boolean {

        return object.type === "button";

    }

    resolve(object: VisionObject): SemanticResult {

        return {

            type: "control",

            intent:
                object.label
                    ?.toLowerCase()
                    .includes("build")
                    ? "compile-project"
                    : "click",

            confidence: 0.9,

        };

    }

}

export const buttonRule =
    new ButtonRule();