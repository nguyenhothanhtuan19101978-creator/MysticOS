/**
 * MCK-AUTO-022.5
 *
 * Development Feedback Surface Adapter
 */

import {
  DevelopmentFeedbackCommandHandler
} from "./DevelopmentFeedbackCommandHandler";


export class DevelopmentFeedbackSurfaceAdapter {


  private handler =
    new DevelopmentFeedbackCommandHandler();


  getSurface() {

    return this.handler.getStatus();
  }
}