/**
 * MCK-AUTO-023.5
 *
 * Development Optimization Surface Adapter
 */

import {
  DevelopmentOptimizationCommandHandler
} from "./DevelopmentOptimizationCommandHandler";


export class DevelopmentOptimizationSurfaceAdapter {


  private handler =
    new DevelopmentOptimizationCommandHandler();


  getSurface() {

    return this.handler.getStatus();
  }
}