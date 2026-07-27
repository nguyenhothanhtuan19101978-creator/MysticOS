/**
 * MysticOS Architecture Analyzer
 *
 * ImportGraph
 *
 * Core directed graph structure used
 * for dependency analysis.
 */


export interface DependencyNode {

    id:string;

    imports:Set<string>;

    importedBy:Set<string>;

}



export interface DependencyEdge {

    from:string;

    to:string;

}



export class ImportGraph {


    private nodes:
    Map<string, DependencyNode>;



    constructor(){

        this.nodes =
            new Map();

    }



    /**
     * Add file/module node
     */
    addNode(
        id:string
    ):void {


        if(
            !this.nodes.has(id)
        ){

            this.nodes.set(
                id,
                {
                    id,

                    imports:
                        new Set(),

                    importedBy:
                        new Set()
                }
            );

        }

    }



    /**
     * Add dependency relation
     *
     * from -> to
     */
    addDependency(
        from:string,
        to:string
    ):void {


        this.addNode(from);

        this.addNode(to);



        const source =
            this.nodes.get(from)!;


        const target =
            this.nodes.get(to)!;



        source.imports.add(
            to
        );


        target.importedBy.add(
            from
        );

    }



    /**
     * Get node
     */
    getNode(
        id:string
    ):
    DependencyNode | undefined {


        return this.nodes.get(
            id
        );

    }



    /**
     * All nodes
     */
    getNodes():
    DependencyNode[] {


        return Array.from(
            this.nodes.values()
        );

    }



    /**
     * Outgoing dependencies
     */
    getDependencies(
        id:string
    ):
    string[] {


        const node =
            this.nodes.get(id);


        if(!node){

            return [];

        }


        return Array.from(
            node.imports
        );

    }



    /**
     * Incoming dependencies
     */
    getDependents(
        id:string
    ):
    string[] {


        const node =
            this.nodes.get(id);


        if(!node){

            return [];

        }


        return Array.from(
            node.importedBy
        );

    }



    /**
     * Dependency count
     */
    getDependencyCount(
        id:string
    ):number {


        return this.getDependencies(
            id
        ).length;

    }



    /**
     * Dependent count
     */
    getDependentCount(
        id:string
    ):number {


        return this.getDependents(
            id
        ).length;

    }



    /**
     * Export raw graph
     */
    export(){

        return {

            nodes:
                this.getNodes()
                    .map(node=>({

                        id:
                            node.id,

                        imports:
                            Array.from(
                                node.imports
                            ),

                        importedBy:
                            Array.from(
                                node.importedBy
                            )

                    }))

        };

    }



    /**
     * Clear graph
     */
    clear():void {


        this.nodes.clear();

    }


}