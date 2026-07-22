import type { ScreenModel } from "./ScreenModel";

class PerceptionRegistry {

    private current?: ScreenModel;

    update(model: ScreenModel) {

        this.current = model;

    }

    latest() {

        return this.current;

    }

}

export const perceptionRegistry =
    new PerceptionRegistry();