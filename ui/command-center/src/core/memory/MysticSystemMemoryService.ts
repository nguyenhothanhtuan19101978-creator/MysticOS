import {
  MysticMemoryFunctionRegistry,
} from "./MysticMemoryFunctionRegistry";

import type {
  MysticMemoryFunctionRecord,
} from "./MysticMemoryFunctionContract";


export class MysticSystemMemoryService {

  getFunctions():
    readonly MysticMemoryFunctionRecord[] {

    return MysticMemoryFunctionRegistry;

  }

}