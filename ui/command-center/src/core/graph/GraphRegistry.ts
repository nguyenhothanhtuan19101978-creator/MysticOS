import type { GraphNode } from "./GraphNode";
import type { GraphEdge } from "./GraphEdge";
import type { GraphStatus } from "./GraphState";

import { liveEventBus } from "../live";

class GraphRegistry {

    private nodes = new Map<string, GraphNode>();

    private edges: GraphEdge[] = [];

    registerNode(node: GraphNode) {

        this.nodes.set(node.id, node);

    }

    registerEdge(edge: GraphEdge) {

        this.edges.push(edge);

    }

    updateStatus(
        id: string,
        status: GraphStatus
    ) {

        const node = this.nodes.get(id);

        if (!node) return;

        node.status = status;

        liveEventBus.emit({

            type: "NODE_STATUS_CHANGED",

            nodeId: id,

            status,

        });

    }

    getNode(id: string) {

        return this.nodes.get(id);

    }

    getNodes() {

        return [...this.nodes.values()];

    }

    getEdges() {

        return [...this.edges];

    }

    clear() {

        this.nodes.clear();

        this.edges = [];

    }

}

export const graphRegistry = new GraphRegistry();