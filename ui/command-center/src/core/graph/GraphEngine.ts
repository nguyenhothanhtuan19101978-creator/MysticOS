import { graphRegistry } from "./GraphRegistry";

export class GraphEngine {

    nodes() {

        return graphRegistry.getNodes();

    }

    edges() {

        return graphRegistry.getEdges();

    }

}

export const graphEngine = new GraphEngine();