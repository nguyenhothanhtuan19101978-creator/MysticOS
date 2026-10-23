import type {
    ReactNode
} from "react";


export interface SurfaceDefinition {

    id:string;

    title:string;

    render:()=>ReactNode;

}