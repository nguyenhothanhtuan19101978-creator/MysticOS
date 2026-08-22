import { FounderExperienceCommandBinding } from "../experience/runtime/FounderExperienceCommandBinding";

let activated = false;

export function startFounderCommandBinding() {

    if (activated) {
        return;
    }

    activated = true;

    return new FounderExperienceCommandBinding();
}
