import {
    describe,
    expect,
    it,
    vi
} from "vitest";

import {
    render,
    fireEvent
} from "@testing-library/react";

import {
    TempleInteractiveControl
} from "../TempleInteractiveControl";


describe(
    "MCK-UI-INTERACTION-006.1 Interactive Control",
    () => {

        it(
            "renders an interactive control",
            () => {

                const view =
                    render(
                        <TempleInteractiveControl
                            controlId="temple-open"
                            label="Open"
                        />
                    );


                const button =
                    view.getByRole(
                        "button",
                        {
                            name: "Open"
                        }
                    );


                expect(
                    button
                ).toBeTruthy();


                expect(
                    button.getAttribute(
                        "data-mysticos-control"
                    )
                ).toBe(
                    "true"
                );

            }
        );


        it(
            "activates on click",
            () => {

                const onActivate =
                    vi.fn();


                const view =
                    render(
                        <TempleInteractiveControl
                            controlId="temple-open"
                            label="Open"
                            onActivate={
                                onActivate
                            }
                        />
                    );


                const button =
                    view.getByRole(
                        "button",
                        {
                            name: "Open"
                        }
                    );


                fireEvent.click(
                    button
                );


                expect(
                    onActivate
                ).toHaveBeenCalledWith(
                    "temple-open"
                );


                expect(
                    button.getAttribute(
                        "data-control-state"
                    )
                ).toBe(
                    "ACTIVE"
                );

            }
        );


        it(
            "activates from keyboard",
            () => {

                const onActivate =
                    vi.fn();


                const view =
                    render(
                        <TempleInteractiveControl
                            controlId="temple-command"
                            label="Command"
                            onActivate={
                                onActivate
                            }
                        />
                    );


                const button =
                    view.getByRole(
                        "button",
                        {
                            name: "Command"
                        }
                    );


                fireEvent.keyDown(
                    button,
                    {
                        key: "Enter"
                    }
                );


                expect(
                    onActivate
                ).toHaveBeenCalledWith(
                    "temple-command"
                );

            }
        );

    }
);
