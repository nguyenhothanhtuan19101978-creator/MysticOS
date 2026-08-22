import { describe, it, expect } from "vitest";
import { ConstitutionRuntime } from "../runtime/ConstitutionRuntime";

describe(
 "MCK-FOUNDER-CONSTITUTION-001",
 ()=>{

 it(
 "loads founder rules",
 ()=>{

 const runtime =
  new ConstitutionRuntime();

 expect(
  runtime.getRules().length
 ).toBeGreaterThan(0);

 });

});
