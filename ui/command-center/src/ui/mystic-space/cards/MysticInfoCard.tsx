import type {
    ReactNode
} from "react";

import {
    MYSTIC_SPATIAL_THEME
} from "../theme/MysticSpatialTheme";

interface Props {

    title: string;

    icon?: string;

    children: ReactNode;

}


export function MysticInfoCard({
    title,
    icon,
    children
}: Props) {

    return (

        <section

            data-mystic-info-card="true"

            style={{

                background:
                    MYSTIC_SPATIAL_THEME.panel,

                border:
                    `1px solid ${MYSTIC_SPATIAL_THEME.border}`,

                borderRadius:
                    MYSTIC_SPATIAL_THEME.radius,

                padding:
                    "16px",

                color:
                    "#ffffff",

                width:
                    "100%",

                minWidth:
                    "0",

                boxSizing:
                    "border-box",

                overflow:
                    "hidden",

                backdropFilter:
                    "blur(8px)"

            }}

        >

            <h3

                style={{

                    margin:
                        "0 0 10px 0",

                    color:
                        "#ffffff",

                    fontSize:
                        "18px",

                    fontWeight:
                        700,

                    display:
                        "flex",

                    alignItems:
                        "center",

                    gap:
                        "8px",

                    overflowWrap:
                        "break-word"

                }}

            >

                {icon} {title}

            </h3>


            <div

                style={{

                    color:
                        "#d9e6ff",

                    fontSize:
                        "14px",

                    lineHeight:
                        1.5,

                    overflowWrap:
                        "break-word"

                }}

            >

                {children}

            </div>


        </section>

    );

}