import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../../communication";


async function run() {

  await bootCommunication();

  const evidence =
    queryBus.execute({
      name: "GET_FILE_CONTENT",

      payload: {
        requester: "COUNCIL",
        path: "src/App.tsx",
      },
    });


  console.log(
    JSON.stringify(
      evidence,
      null,
      2,
    ),
  );

}


run();