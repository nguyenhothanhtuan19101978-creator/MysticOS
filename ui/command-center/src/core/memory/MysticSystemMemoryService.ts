import {
  MysticMemoryFunctionRegistry,
} from "./MysticMemoryFunctionRegistry";


import {
  MysticMemoryToolRegistry,
} from "./MysticMemoryToolRegistry.generated";


import {
  mysticMemoryCapabilityService,
} from "./MysticMemoryCapabilityService";


import type {
  MysticMemoryFunctionRecord,
} from "./MysticMemoryFunctionContract";


import type {
  MysticCapabilityRecord,
} from "./MysticCapabilityRegistryContract";


export interface MysticSystemMemoryMap {

  readonly capabilities:
    readonly MysticCapabilityRecord[];

  readonly functions:
    readonly MysticMemoryFunctionRecord[];

  readonly tools:
    readonly MysticCapabilityRecord[];

}


export class MysticSystemMemoryService {


  getFunctions():
    readonly MysticMemoryFunctionRecord[] {

    return [
      ...MysticMemoryFunctionRegistry,
    ];

  }


  getCapabilities():
    readonly MysticCapabilityRecord[] {

    return mysticMemoryCapabilityService
      .getCapabilities();

  }


  getTools():
    readonly MysticCapabilityRecord[] {

    return [
      ...MysticMemoryToolRegistry,
    ];

  }


  getMap():
    MysticSystemMemoryMap {

    return {

      capabilities:
        this.getCapabilities(),

      functions:
        this
          .getFunctions()
          .filter(
            entry =>
              !entry.type ||
              entry.type === "FUNCTION",
          ),

      tools:
        this.getTools(),

    };

  }


  getAllEntries():
    readonly (
      | MysticCapabilityRecord
      | MysticMemoryFunctionRecord
    )[] {

    return [

      ...this.getCapabilities(),

      ...this.getFunctions(),

      ...this.getTools(),

    ];

  }


  search(
    query:
      string,
  ):
    readonly (
      | MysticCapabilityRecord
      | MysticMemoryFunctionRecord
    )[] {

    const normalized =
      query
        .trim()
        .toLowerCase();


    if (
      !normalized
    ) {

      return this.getAllEntries();

    }


    return this
      .getAllEntries()
      .filter(
        entry => {

          const syntax =
            Array.isArray(
              entry.syntax,
            )
              ? entry.syntax.join(" ")
              : entry.syntax;


          const executionPath =
            "executionPath"
            in entry
              ? entry.executionPath
              : (
                  "executionPaths"
                  in entry
                    ? entry.executionPaths
                        .map(
                          path =>
                            path.path.join(
                              "/",
                            ),
                        )
                        .join(" ")
                    : ""
                );


          const searchable = [

            entry.id,

            entry.name,

            entry.domain,

            entry.description,

            syntax,

            executionPath,

            entry.evidence ?? "",

            entry.checkpoint ?? "",

          ]
            .join(" ")
            .toLowerCase();


          return searchable
            .includes(
              normalized,
            );

        },
      );

  }

}


export const mysticSystemMemoryService =
  new MysticSystemMemoryService();