import type {
CouncilChallengeResponse,
}
from "./CouncilChallengeContract";


export class CouncilChallengeRecorder {


private records:
CouncilChallengeResponse[] =
[];



record(
response:
CouncilChallengeResponse,
)
{

this.records.push(response);

}



history()
{

return [
...this.records
];

}


}