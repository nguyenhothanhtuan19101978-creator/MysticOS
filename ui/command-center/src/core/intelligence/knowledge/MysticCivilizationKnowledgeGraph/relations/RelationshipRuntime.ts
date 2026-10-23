import { RelationshipGraphStore } from "../store/RelationshipGraphStore";
import type { KnowledgeRelationship } from "./RelationshipAnalyzer";

export class RelationshipRuntime {
    private store = new RelationshipGraphStore();

    connect(
        from: string,
        to: string,
        relation: KnowledgeRelationship["relation"],
        strength: number = 0.5
    ) {
        const edge: KnowledgeRelationship = { from, to, relation, strength };
        this.store.add(edge);
        return edge;
    }

    relations() {
        return this.store.all();
    }
}