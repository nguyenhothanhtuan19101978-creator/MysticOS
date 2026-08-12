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

}


type SpatialZoneStyle = {

    top: string;

    left?: string;

    right?: string;

    width: string;

    height: string;

};


const spatialZones: Record<
    NonNullable<Props["zone"]>,
    SpatialZoneStyle
> = {


    founder: {

        top: "0%",

        left: "0%",

        width: "70%",

        height: "30%"

    },


    temple: {

        top: "30%",

        left: "0%",

        width: "70%",

        height: "45%"

    },


    intelligence: {

        top: "75%",

        left: "0%",

        width: "70%",

        height: "25%"

    },


    command: {

        top: "0%",

        left: "70%",

        width: "30%",

        height: "100%"

    }

};



export function MysticOSSpatialRegion({

    id,

    children,

    zone = "temple"

}: Props) {


    const regionStyle =
        spatialZones[zone];


    const style: CSSProperties = {


        position: "absolute",


        top: regionStyle.top,


        left: regionStyle.left,


        right: regionStyle.right,


        width: regionStyle.width,


        height: regionStyle.height,


        minHeight: 0,


        overflow: "hidden",


        display: "flex",


        flexDirection: "column",


        boxSizing: "border-box",


        padding: "16px",


        zIndex:

            zone === "command"

                ? 50

                : 10,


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