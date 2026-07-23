import {
  taskManager
} from "./TaskManager";


import {
  taskDispatcher
} from "./TaskDispatcher";

import {
 executionEngine
}
from "../execution/ExecutionEngine";

export function registerTasks(){


  taskManager.create({

    id:"task-001",

    title:
    "Analyze MysticOS Growth",

    description:
    "Analyze future development strategy",

    priority:1,

    status:"pending",

    createdAt:
    Date.now()

  });



  taskDispatcher.dispatch();
  executionEngine.run();


}