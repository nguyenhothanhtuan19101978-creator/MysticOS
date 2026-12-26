import { createConnection, type Socket } from "node:net";

const PIPE_PATH_PATTERN =
  /^\\\\\\.\\pipe\\MysticOS\.LotteryEvidenceCapture\.WorkerCommand\.v1\.[A-Za-z0-9-]{16,64}$/;

export function connectWindowsWorkerCommandPipe(
  pipePath: string,
  connectSocket: (path: string) => Socket = createConnection,
): Promise<Socket> {
  if (typeof pipePath !== "string" || !PIPE_PATH_PATTERN.test(pipePath)) {
    return Promise.reject(new Error("WORKER_COMMAND_PIPE_PATH_INVALID"));
  }

  return new Promise((resolve, reject) => {
    const socket = connectSocket(pipePath);
    const onConnect = (): void => {
      socket.removeListener("error", onError);
      resolve(socket);
    };
    const onError = (error: Error): void => {
      socket.removeListener("connect", onConnect);
      socket.destroy();
      reject(error);
    };
    socket.once("connect", onConnect);
    socket.once("error", onError);
  });
}
