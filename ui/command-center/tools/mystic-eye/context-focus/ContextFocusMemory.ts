export class ContextFocusMemory {

    private records: unknown[] = [];


    remember(data: unknown) {
        this.records.push(data);
    }


    getHistory() {
        return this.records;
    }

}
