/**
 * MCK-ARCHITECT-AUTO-001-C
 *
 * Architect Recommendation Memory
 */


import type {
  ArchitectRecommendationContract,
} from "./ArchitectRecommendationContract";



export class ArchitectRecommendationMemory {


  private recommendations:
    ArchitectRecommendationContract[] = [];



  add(

    recommendation:
      ArchitectRecommendationContract,

  ): void {


    this.recommendations.push(
      recommendation,
    );

  }



  getAll():

  ArchitectRecommendationContract[] {


    return [
      ...this.recommendations,
    ];

  }



  findOpen():

  ArchitectRecommendationContract[] {


    return this.recommendations.filter(

      item =>
        item.status === "OPEN",

    );

  }



  clear(): void {

    this.recommendations = [];

  }


}