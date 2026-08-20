/**
 * MCK-TEMPLE-EYE-002-B
 *
 * Mystic Eye File Content Observer
 *
 * Responsibility:
 *
 * - Receive file content
 * - Normalize observation metadata
 * - Emit observation object
 *
 * NOT responsible:
 * - Architecture analysis
 * - Code modification
 * - Learning
 */


import type {
  MysticEyeFileObservation,
} from "./MysticEyeFileObservationContract";



export class MysticEyeFileContentObserver {


  observe(
    path: string,
    content: string,
  ): MysticEyeFileObservation {


    return {

      path,


      extension:
        this.resolveExtension(path),


      content,


      size:
        content.length,


      observedAt:
        Date.now(),

    };

  }



  private resolveExtension(
    path: string,
  ): string {


    const index =
      path.lastIndexOf(".");


    if(index < 0){

      return "";

    }


    return path.slice(
      index + 1,
    );

  }


}