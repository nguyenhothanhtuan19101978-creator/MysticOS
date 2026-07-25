import {
  kernel
} from "../kernel";


export function registerRuntimeEvents() {


  kernel.eventBus.on(
    "kernel.started",
    () => {

      console.log(
        "[MysticOS] Kernel Online"
      );

    }
  );



  kernel.eventBus.on(
    "world.entered",
    (
      data: unknown
    ) => {

      console.log(
        "[MysticOS] Enter World:",
        data
      );

    }
  );


}