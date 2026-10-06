import {
  bootCommunication,
} from "../../core/kernel/boot/bootCommunication";

await bootCommunication();

if (
  typeof window === "undefined" ||
  typeof window.__MYSTICOS_COUNCIL_CONSULT__ !== "function"
) {
  throw new Error(
    "Live Council communication bootstrap did not expose __MYSTICOS_COUNCIL_CONSULT__",
  );
}

console.log(
  "[LIVE-TEST] Council communication bridge ACTIVE",
);