import type { GraphNode } from "./GraphNode";
import type { GraphEdge } from "./GraphEdge";

class GraphRegistry {

    private nodes = new Map<string, GraphNode>();

    private edges: GraphEdge[] = [];

    registerNode(node: GraphNode) {

        this.nodes.set(node.id, node);

    }

    registerEdge(edge: GraphEdge) {

        this.edges.push(edge);

    }

    getNodes() {

        return [...this.nodes.values()];

    }

    getEdges() {

        return this.edges;

    }

}

export const graphRegistry = new GraphRegistry();