import type {
    ReactNode
} from "react";


import {
    FaceLayout
} from "./FaceLayout";



interface MysticOSFaceProps {

    children: ReactNode;

}



export function MysticOSFace(
    {
        children
    }: MysticOSFaceProps
){

    return (

        <FaceLayout>

            {children}

        </FaceLayout>

    );

}