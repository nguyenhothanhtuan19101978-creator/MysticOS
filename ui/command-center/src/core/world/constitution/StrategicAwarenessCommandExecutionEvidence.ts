import type {
  StrategicAwarenessCommandExecutionEvidence,
  StrategicAwarenessCommandExecutionEvidenceProvider
} from "./StrategicAwarenessCommandExecutionEvidenceContract";


export class StrategicAwarenessCommandExecutionEvidenceStore
implements StrategicAwarenessCommandExecutionEvidenceProvider {


private records:
StrategicAwarenessCommandExecutionEvidence[] = [];



record(
evidence:
StrategicAwarenessCommandExecutionEvidence
)
:
StrategicAwarenessCommandExecutionEvidence {


const materialized = {

...evidence,

evidenceId:
evidence.evidenceId ||
crypto.randomUUID(),

executedAt:
evidence.executedAt ||
Date.now()

};


this.records.push(
materialized
);


return materialized;

}



latest()
:
readonly StrategicAwarenessCommandExecutionEvidence[] {

return [
...this.records
];

}


}



export const strategicAwarenessCommandExecutionEvidence =
new StrategicAwarenessCommandExecutionEvidenceStore();
