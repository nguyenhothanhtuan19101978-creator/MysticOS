export class GovernanceAuditTrail {


    private records: unknown[] = [];


    record(event: unknown) {

        this.records.push(event);

    }


    history() {

        return this.records;

    }


}
