export interface OperationalAgentMemoryBinding {


agentId:string;


memoryProviderId:string;


access:
| "READ_ONLY"
| "READ_WRITE";


governanceRequired:boolean;


}

