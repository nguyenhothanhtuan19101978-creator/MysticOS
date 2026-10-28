export class ContextBridgeAudit {


    private logs: unknown[] = [];


    record(event: unknown) {

        this.logs.push(event);

    }


    history() {

        return this.logs;

    }


}
