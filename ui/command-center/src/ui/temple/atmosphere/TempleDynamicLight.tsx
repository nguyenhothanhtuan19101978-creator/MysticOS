import type {
    ReactNode
}
from "react";

import type {
    TempleDynamicLightContract
}
from "../contracts/TempleDynamicLightContract";

interface Props {
    light: TempleDynamicLightContract;
    children: ReactNode;
}

export function TempleDynamicLight({
    light,
    children
}: Props) {

    const opacity =
        Math.max(
            0,
            Math.min(
                1,
                light.intensity
            )
        );

    return (
        <div
            data-light-mode={light.mode}
            style={{
                position: "relative",
                width: "100%",
                minHeight: "100%"
            }}
        >

            {light.enabled && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        pointerEvents: "none",

                        background:
                            `radial-gradient(
                                circle at 50% 45%,
                                rgba(
                                    ${light.color},
                                    ${opacity}
                                ),
                                transparent 62%
                            )`,

                        transition:
                            "background 1800ms ease"
                    }}
                />
            )}

            <div
                style={{
                    position: "relative",
                    width: "100%",
                    minHeight: "100%"
                }}
            >
                {children}
            </div>

        </div>
    );
}
