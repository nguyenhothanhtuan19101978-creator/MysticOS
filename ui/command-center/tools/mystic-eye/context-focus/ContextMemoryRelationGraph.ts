export interface MemoryRelation {

    from: string;

    to: string;

    relation: string;

}


export class ContextMemoryRelationGraph {


    private relations: MemoryRelation[] = [];


    connect(relation: MemoryRelation) {

        this.relations.push(relation);

    }


    getRelations() {

        return this.relations;

    }


}
