import { Kernel } from "./Kernel";

import {
  RuntimeService,
  NavigationService
} from "../services";


/**
 * MysticOS Bootstrap Engine
 *
 * Responsible for:
 * - Creating Kernel
 * - Registering Services
 * - Starting System
 */
export async function bootstrap() {


  const kernel = new Kernel();


  /**
   * Register Core Services
   */

  kernel.register(
    new RuntimeService()
  );


  kernel.register(
    new NavigationService()
  );


  /**
   * Start Kernel Lifecycle
   */

  await kernel.boot();


  return kernel;

}