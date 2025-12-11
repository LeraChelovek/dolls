
const userKey = "doll/username"
const recordKey = "doll/records"

function getUserName() {
    return localStorage.getItem(userKey)
}

class Record {
    constructor(username, result, difficulty) {
        this.username = username;
        this.result = result;
        this.difficulty = difficulty;
    }
    static addResult(record) {
        const arr = this.loadResults();
        const string =JSON.stringify([...arr, record]);
        localStorage.setItem(recordKey, string);
    }
    static loadResults() {
        const records = localStorage.getItem(recordKey)
        const parsed = JSON.parse(records);
        return  parsed ?? [];
    }
    static removeResults() {
        localStorage.setItem(recordKey, null);
    }
    static isDifficultyFinished(username, difficulty) {
        return this.loadResults().some( x => x.username == username && x.difficulty == difficulty);
    }
}