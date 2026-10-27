import type {
    ReactNode,
    CSSProperties
} from "react";


interface Props {

    id: string;

    children: ReactNode;

    zone?:
        | "founder"
        | "temple"
        | "intelligence"
        | "command";

    nested?: boolean;

}


type SpatialZoneStyle = {

    top: string;

    left?: string;

    right?: string;

    width: string;

    height: string;

};


const spatialZones:
    Record<
        NonNullable<Props["zone"]>,
        SpatialZoneStyle
    >
    = {

        founder: {
            top: "24px",
            left: "24px",
            width: "360px",
            height: "auto"
        },

        temple: {
            top: "0",
            left: "0",
            width: "100%",
            height: "100%"
        },

        intelligence: {
            top: "0",
            left: "0",
            width: "100%",
            height: "100%"
        },

        command: {
            top: "0",
            right: "0",
            width: "100%",
            height: "100%"
        }

    };


export function MysticOSSpatialRegion({

    id,

    children,

    zone = "temple",

    nested = false

}: Props) {

    const regionStyle =
        spatialZones[zone];


    const style:
        CSSProperties = nested

        ? {

            position: "relative",

            width: "100%",
            height: "100%",

            display: "flex",

            flexDirection: "column",

            gap: "16px",

            boxSizing: "border-box",

            padding: "16px",

            color: "#ffffff",

            /*
             * Nested region is also visual-only
             * unless a child explicitly opts in.
             */
            pointerEvents: "none"

        }

        : {

            position: "absolute",

            top: regionStyle.top,

            left: regionStyle.left,

            right: regionStyle.right,

            width: regionStyle.width,

            height: regionStyle.height,

            display: "flex",

            flexDirection: "column",

            gap: "16px",

            alignItems: "flex-start",

            boxSizing: "border-box",

            overflow: "visible",

            zIndex:
                zone === "founder"
                    ? 40
                    : zone === "command"
                        ? 50
                        : 10,

            /*
             * CRITICAL:
             *
             * Spatial markers never block Canvas.
             */
            pointerEvents: "none",

            userSelect: "none",

            color: "#ffffff"

        };


    return (

        <section

            data-spatial-region={id}

            data-spatial-zone={zone}

            style={style}

        >

            {children}

        </section>

    );

}