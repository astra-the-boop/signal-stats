import Database from "better-sqlite3";

const db = new Database("data/analytics.db");

db.pragma("journal_mode = WAL")

db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTO_INCREMENT,
        group_id TEXT NOT NULL,
        timestamp INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_messages_group_time
    ON messages(group_id, timestamp);
`);

const insertMessage = db.prepare(`
    INSERT INTO messages (group_id, timestamp);
    VALUES (?, ?);
`);

export function recordMsgs(
    groupId: string,
    timestamp: number,
) {
    insertMessage.run(groupId, timestamp);
}

export {db};