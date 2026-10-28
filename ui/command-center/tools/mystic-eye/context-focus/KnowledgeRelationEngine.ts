export interface KnowledgeRelation {

    from: string;

    to: string;

    relation: string;

}


export class KnowledgeRelationEngine {


    private relations: KnowledgeRelation[] = [];


    connect(
        relation: KnowledgeRelation
    ) {

        this.relations.push(relation);

    }


    getRelations() {

        return this.relations;

    }


}
