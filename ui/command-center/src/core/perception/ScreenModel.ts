import type { ScreenNode } from "./ScreenNode";
import type { ScreenRelationship } from "./ScreenRelationship";

export interface ScreenModel {

    timestamp: number;

    nodes: ScreenNode[];

    relationships: ScreenRelationship[];

}