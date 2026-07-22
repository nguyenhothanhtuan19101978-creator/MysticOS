export interface ScreenRelationship {

    source: string;

    target: string;

    relation:
        | "contains"
        | "parent"
        | "child"
        | "next";

}