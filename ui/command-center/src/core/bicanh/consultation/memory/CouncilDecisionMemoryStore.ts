import type {
  CouncilDecisionMemoryRecord,
} from "./CouncilDecisionMemoryContract";


export class CouncilDecisionMemoryStore {


  private records:
    CouncilDecisionMemoryRecord[] =
    [];


  private listeners:
    Array<
      (
        record:
          CouncilDecisionMemoryRecord,
      ) => void
    > =
    [];


  save(
    record:
      CouncilDecisionMemoryRecord,
  ) {

    this.records.push(
      record,
    );


    for (
      const listener
      of this.listeners
    ) {

      listener(
        record,
      );

    }

  }


  subscribe(
    listener:
      (
        record:
          CouncilDecisionMemoryRecord,
      ) => void,
  ) {

    this.listeners.push(
      listener,
    );

  }


  findByQuestion(
    question:
      string,
  ) {

    return this.records.filter(
      record =>
        record.question
          .toLowerCase()
          .includes(
            question.toLowerCase(),
          ),
    );

  }


  all() {

    return [
      ...this.records,
    ];

  }


}