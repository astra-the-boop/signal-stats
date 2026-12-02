import {db} from "../database";

export function getDailyCount(days=30){
    return db.prepare(`
        SELECT
            date(timestamp/1000, 'unixepoch', 'localtime') AS day,
            COUNT(*) AS messages
        FROM messages
        WHERE timestamp >= ?
        GROUP BY day
        ORDER BY day ASC
    `).all(Date.now() - days * 24*60*60*1000);
}

export function getHourlyCount(){
    return db.prepare(`
        SELECT
            CAST(strftime(
                '%H',
                timestamp/1000,
                'unixepoch',
                'localtime'
            ) AS INTEGER) AS hour,
            COUNT(*) AS messages
        FROM messages
        GROUP BY hour
        ORDER BY hour ASC
    `).all()
}

export function getTotalCount(){
    const res = db.prepare(`
        SELECT COUNT(*) AS total
        FROM messages
    `).get() as {total: number};

    return res.total;
}

export function getWeekdayCount() {
    return db.prepare(`
        SELECT
            CAST(strftime(
                '%w',
                timestamp/1000,
                'unixepoch',
                'localtime'
            ) AS INTEGER) AS weekday,
            COUNT(*) AS messages
        FROM messages
        GROUP BY weekday
        ORDER BY weekday ASC
    `).all();
}


