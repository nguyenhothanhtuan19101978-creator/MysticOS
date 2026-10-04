import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";

import { dirname } from "node:path";

import type {
  CouncilWorkContinuityRecord,
  CouncilWorkContinuityStore,
} from "./CouncilWorkContinuityContract";

import {
  JsonCouncilWorkContinuitySerializer,
} from "./JsonCouncilWorkContinuitySerializer";

import type {
  CouncilWorkContinuitySerializer,
} from "./CouncilWorkContinuitySerializerContract";

export class FileCouncilWorkContinuityStore
  implements CouncilWorkContinuityStore
{
  private readonly filePath: string;
  private readonly serializer: CouncilWorkContinuitySerializer;

  constructor(
    filePath: string,
    serializer: CouncilWorkContinuitySerializer =
      new JsonCouncilWorkContinuitySerializer(),
  ) {
    this.filePath = filePath;
    this.serializer = serializer;
  }

  async save(
    record: CouncilWorkContinuityRecord,
  ): Promise<void> {
    const directory = dirname(this.filePath);

    mkdirSync(directory, {
      recursive: true,
    });

    const serialized =
      this.serializer.serialize(record);

    const temporaryPath =
      `${this.filePath}.tmp`;

    writeFileSync(
      temporaryPath,
      serialized,
      "utf8",
    );

    renameSync(
      temporaryPath,
      this.filePath,
    );
  }

  async load(
    workId: string,
  ): Promise<CouncilWorkContinuityRecord | null> {
    const record = await this.loadActive();

    if (record === null) {
      return null;
    }

    return record.workId === workId
      ? record
      : null;
  }

  async loadActive(): Promise<CouncilWorkContinuityRecord | null> {
    if (!existsSync(this.filePath)) {
      return null;
    }

    const serialized =
      readFileSync(this.filePath, "utf8");

    return this.serializer.deserialize(serialized);
  }

  async clear(
    workId: string,
  ): Promise<void> {
    const record = await this.loadActive();

    if (record === null || record.workId !== workId) {
      return;
    }

    unlinkSync(this.filePath);
  }
}
