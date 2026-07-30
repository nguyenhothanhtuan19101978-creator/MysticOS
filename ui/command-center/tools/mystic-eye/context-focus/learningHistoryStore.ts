export class LearningHistoryStore {

    private history: unknown[] = [];


    store(data: unknown) {
        this.history.push(data);
    }


    getAll() {
        return this.history;
    }

}
