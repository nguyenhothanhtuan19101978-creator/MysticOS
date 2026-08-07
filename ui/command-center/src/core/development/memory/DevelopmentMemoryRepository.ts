/**
 * MCK-AUTO-017.2
 *
 * Development Memory Repository v0.1
 *
 * Provides stable access boundary
 * between memory consumers and storage.
 */

import type {
  DevelopmentMemoryRecord,
} from "./DevelopmentMemoryContract";

import {
  DevelopmentMemoryStore,
} from "./DevelopmentMemoryStore";


export class DevelopmentMemoryRepository {

  private readonly store:
    DevelopmentMemoryStore;


  constructor(
    store: DevelopmentMemoryStore,
  ) {
    this.store = store;
  }


  save(
    record: DevelopmentMemoryRecord,
  ): void {

    this.store.add(record);
  }


  getAll():
    DevelopmentMemoryRecord[] {

    return this.store.getAll();
  }


  find(
    id: string,
  ):
    DevelopmentMemoryRecord | undefined {

    return this.store.findById(id);
  }


  delete(
    id: string,
  ):
    boolean {

    return this.store.remove(id);
  }


  size():
    number {

    return this.store.count();
  }
}