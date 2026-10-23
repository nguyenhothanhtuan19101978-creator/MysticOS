import {
 describe,
 expect,
 it,
} from "vitest";


import {
 DefaultBicanhRuntimeFileProvider,
} from "../BicanhRuntimeFileProvider.js";


describe(
 "MCK-BI-CANH-EVIDENCE-RETRIEVAL-007",
 ()=>{


 it(
 "creates runtime file provider",
 ()=>{


 const provider =
  new DefaultBicanhRuntimeFileProvider();


 const result =
  provider.provide({
    path:
      "src/App.tsx",
  });


 expect(result)
  .toBeNull();


 });


});