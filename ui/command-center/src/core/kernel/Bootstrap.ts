import {
  registerRuntimeEvents
} from "../events/RuntimeEventListener";
import { Kernel } from "./Kernel";

import {
  RuntimeService,
  NavigationService,
  WorldService
} from "../services";


/**
 * MysticOS Bootstrap Engine
 *
 * Responsible for:
 * - Create Kernel
 * - Register Services
 * - Start System
 */
export async function bootstrap() {


  const kernel = new Kernel();
  registerRuntimeEvents();


  /**
   * Core Services Registration
   */

  kernel.register(
    new RuntimeService()
  );


  kernel.register(
    new NavigationService()
  );


  kernel.register(
    new WorldService()
  );


  /**
   * Start Kernel Lifecycle
   */

  await kernel.boot();


  return kernel;

}