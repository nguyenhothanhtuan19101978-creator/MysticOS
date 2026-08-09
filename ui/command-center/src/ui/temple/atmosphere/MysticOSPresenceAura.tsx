import type {
    ReactNode
}
from "react";

import type {
    MysticOSPresenceAuraContract
}
from "../contracts/MysticOSPresenceAuraContract";

interface Props {
    aura: MysticOSPresenceAuraContract;
    children: ReactNode;
}

export function MysticOSPresenceAura({
    aura,
    children
}: Props) {

    const intensity =
        Math.max(
            0,
            Math.min(
                1,
                aura.intensity
            )
        );

    return (
        <div
            data-aura-mode={aura.mode}
            style={{
                position: "relative",
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center"
            }}
        >

            {aura.enabled && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",

                        width: "280px",
                        height: "280px",

                        borderRadius: "50%",

                        background:
                            `radial-gradient(
                                circle,
                                rgba(
                                    ${aura.color},
                                    ${intensity}
                                ),
                                rgba(
                                    ${aura.color},
                                    ${intensity * 0.35}
                                ) 35%,
                                transparent 72%
                            )`,

                        filter: "blur(12px)",

                        pointerEvents: "none",

                        animation:
                            "mysticos-presence-aura 4s ease-in-out infinite",

                        transition:
                            "all 1600ms ease"
                    }}
                />
            )}

            <div
                style={{
                    position: "relative",
                    zIndex: 1
                }}
            >
                {children}
            </div>

            <style>
                {`
                    @keyframes mysticos-presence-aura {

                        0% {
                            transform: scale(0.92);
                            opacity: 0.72;
                        }

                        50% {
                            transform: scale(1.08);
                            opacity: 1;
                        }

                        100% {
                            transform: scale(0.92);
                            opacity: 0.72;
                        }

                    }
                `}
            </style>

        </div>
    );
}