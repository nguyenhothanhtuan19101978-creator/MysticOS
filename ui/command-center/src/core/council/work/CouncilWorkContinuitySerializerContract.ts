import type {
  CouncilWorkContinuityRecord,
} from "./CouncilWorkContinuityContract";

export interface CouncilWorkContinuitySerializer {
  serialize(
    record: CouncilWorkContinuityRecord,
  ): string;

  deserialize(
    serialized: string,
  ): CouncilWorkContinuityRecord;
}
