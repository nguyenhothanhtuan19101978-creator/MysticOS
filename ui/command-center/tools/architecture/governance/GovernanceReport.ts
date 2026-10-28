export class GovernanceReport {


 static generate(
   total:number,
   approved:number,
   effective:number
 ){

 console.log(`

================================
 MysticOS Architecture Governance
================================

Detected:
${total}

Approved:
${approved}

Effective:
${effective}

Status:
${effective === 0
 ? "PASS"
 : "REVIEW"}

================================

 `);

 }

}
