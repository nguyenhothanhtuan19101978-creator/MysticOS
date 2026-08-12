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

            style={{

                background:
                    MYSTIC_SPATIAL_THEME.panel,

                border:
                    `1px solid ${MYSTIC_SPATIAL_THEME.border}`,

                borderRadius:
                    MYSTIC_SPATIAL_THEME.radius,

                padding:
                    "20px",

                color:
                    "#ffffff",

                minHeight:
                    "120px",

                boxSizing:
                    "border-box"

            }}

        >

            <h3

                style={{

                    margin: "0 0 12px 0",

                    color: "#ffffff",

                    fontSize: "20px",

                    fontWeight: 700,

                    display: "flex",

                    alignItems: "center",

                    gap: "8px"

                }}

            >

                {icon} {title}

            </h3>


            <div

                style={{

                    color: "#e8e8e8",

                    fontSize: "16px",

                    lineHeight: 1.5

                }}

            >

                {children}

            </div>


        </section>

    );
}