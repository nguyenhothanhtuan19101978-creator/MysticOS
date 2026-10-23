import {
    describe,
    expect,
    it
} from "vitest";

import {
    templeInteractionLiveEventBridge
} from "../../live-event/TempleInteractionLiveEventBridge";



describe(
    "MCK-UI-INTERACTION-006.0 Real Surface Activation",
    () => {

        it(
            "emits CLICK event for an activated surface",
            () => {

                let received:
                    string | undefined;


                const unsubscribe =
                    templeInteractionLiveEventBridge.subscribe(
                        event => {
                            received =
                                event.type;
                        }
                    );


                templeInteractionLiveEventBridge.emit(
                    "temple-shell",
                    "CLICK"
                );


                unsubscribe();


                expect(
                    received
                ).toBe(
                    "CLICK"
                );

            }
        );



        it(
            "emits FOCUS event for an activated surface",
            () => {

                let received:
                    string | undefined;


                const unsubscribe =
                    templeInteractionLiveEventBridge.subscribe(
                        event => {
                            received =
                                event.type;
                        }
                    );


                templeInteractionLiveEventBridge.emit(
                    "temple-shell",
                    "FOCUS"
                );


                unsubscribe();


                expect(
                    received
                ).toBe(
                    "FOCUS"
                );

            }
        );

    }
);
