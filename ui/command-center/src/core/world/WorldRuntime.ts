import { world } from "./index";

export class WorldRuntime {

  start() {

    console.log(
      "World Runtime ONLINE"
    );

    console.table(
      world.getNodes()
    );

  }

}