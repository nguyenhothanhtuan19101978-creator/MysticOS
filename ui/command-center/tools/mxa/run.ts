import { MXAValidator } from "./validation/MXAValidator";

console.log(
  "🚀 MXA Automation Pipeline Started"
);

const validator =
  new MXAValidator();

const result =
  validator.validate();

console.log(
  "MXA Result:",
  result
);
