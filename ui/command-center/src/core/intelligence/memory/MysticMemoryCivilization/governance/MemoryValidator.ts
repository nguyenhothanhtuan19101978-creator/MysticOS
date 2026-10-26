import type { MemoryRecord } from "../contracts/MemoryRecordContract";

export class MemoryValidator {


validate(
memory: Pick<MemoryRecord, "source" | "timestamp">
){

if(
memory &&
memory.source &&
memory.timestamp
){

return true;

}


return false;

}


}
