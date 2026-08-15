export interface OperationalKnowledgeSyncRecord {


id:string;


agentId:string;


knowledgeNodeId:string;


status:
| "SYNCED"
| "PENDING"
| "CONFLICT";


timestamp:string;


}

