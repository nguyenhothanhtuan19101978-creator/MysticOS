import type { MemoryRecord } from "../contracts/MemoryRecordContract";

export class MemoryContextResolver {


resolve(
memory: Pick<MemoryRecord, "subject" | "category">
){

return {

subject:
memory.subject,

context:
memory.category,

meaning:
"Recovered civilization memory"

};

}


}
