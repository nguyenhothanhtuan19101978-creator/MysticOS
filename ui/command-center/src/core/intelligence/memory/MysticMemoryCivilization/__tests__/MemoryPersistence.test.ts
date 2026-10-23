import {
    describe,
    it,
    expect
} from "vitest";


import {
    MemoryVault
} from "../persistence/MemoryVault";



describe(
"MCK-MEMORY-CIVILIZATION-002",
()=>{


it(
"creates persistent memory snapshot",
()=>{


const vault =
new MemoryVault();


const snapshot =
vault.snapshot();


expect(
snapshot.version
)
.toBe("1.0");


});


});
