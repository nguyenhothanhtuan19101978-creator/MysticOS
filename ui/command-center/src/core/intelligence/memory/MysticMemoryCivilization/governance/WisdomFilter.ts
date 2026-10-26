import type { MemoryRecord } from "../contracts/MemoryRecordContract";

export class WisdomFilter {


filter(
memory: Pick<MemoryRecord, "subject" | "source">
){

return {

wisdom:
`Validated insight from ${memory.subject}`,

source:
memory.source

};

}


}
