import { describe,it,expect } from "vitest";
import { KnowledgeGraphRuntime } 
from "../runtime/KnowledgeGraphRuntime";

describe(
"MCK-CIVILIZATION-KNOWLEDGE-GRAPH-001",
()=>{

it(
"loads checkpoint knowledge",
()=>{

const runtime =
new KnowledgeGraphRuntime();

runtime.initialize();

expect(
runtime.graph.snapshot().nodes.length
).toBe(1);

});

});
