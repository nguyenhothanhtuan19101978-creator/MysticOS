import {
  ClassifiedArchitectureNode
} from "./ArchitectureClassifier";


export interface ArchitectureReport {

  total:number;

  domains:
    Record<string, number>;

}


export class ArchitectureReportGenerator {


  generate(
    nodes: ClassifiedArchitectureNode[]
  ): ArchitectureReport {


    const domains:
      Record<string, number> = {};



    for(
      const node of nodes
    ){

      domains[node.domain] =
        (domains[node.domain] ?? 0) + 1;

    }



    return {

      total:
        nodes.length,

      domains

    };

  }


}