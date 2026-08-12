import {
    MysticCommandSpace
} from "./MysticCommandSpace";

import {
    MysticLegacyBridge
} from "../surface/MysticLegacyBridge";


interface Props {
    legacy?: React.ReactNode;
}


export function MysticCommandCenter({
    legacy
}: Props) {

    return (

        <main
            data-mystic-command-center="spatial"
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                zIndex: 20,
                pointerEvents: "auto",
                display: "flex",
                flexDirection: "column"
            }}
        >

            <MysticCommandSpace />


            <MysticLegacyBridge
                enabled={false}
            >
                {legacy}

            </MysticLegacyBridge>


        </main>

    );
}