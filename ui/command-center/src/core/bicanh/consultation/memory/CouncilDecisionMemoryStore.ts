import type {
 CouncilDecisionMemoryRecord,
} from "./CouncilDecisionMemoryContract";


export class CouncilDecisionMemoryStore {


private records:
CouncilDecisionMemoryRecord[] =
[];



save(
record:
CouncilDecisionMemoryRecord,
)
{

this.records.push(record);

}



findByQuestion(
question:string,
)
{

return this.records.filter(
 record =>
 record.question
 .toLowerCase()
 .includes(
 question.toLowerCase()
 )
);

}



all()
{

return [
 ...this.records
 ];

}


}