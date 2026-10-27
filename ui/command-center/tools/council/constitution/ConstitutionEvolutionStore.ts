/**
 * MysticOS Constitution Evolution Store
 *
 * MXA-AUTO-002.B.10
 */

import fs from "fs";
interface ConstitutionEvolutionEntry {
  event: string;
  authority: string;
  result: string;
  timestamp: string;
}

const FILE = "docs/council/constitution/evolution-history.json";

export class ConstitutionEvolutionStore {
  save(record: ConstitutionEvolutionEntry) {
    let history: ConstitutionEvolutionEntry[] = [];

    if (fs.existsSync(FILE)) {
      history = JSON.parse(fs.readFileSync(FILE, "utf8"));
    }

    history.push(record);

    fs.mkdirSync("docs/council/constitution", {
      recursive: true,
    });

    fs.writeFileSync(FILE, JSON.stringify(history, null, 2), "utf8");

    return record;
  }
}
