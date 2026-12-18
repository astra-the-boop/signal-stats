import {db} from "../database/index.js";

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
    //TODO: modify this to return:
    // - amt of msgs for each hr over past day / 24h
    // - total msgs for each hr over past n?
    // - avg amt of msgs for each hr over all time

    const pastDay = db.prepare(`
        WITH RECURSIVE hours(n) AS (
            VALUES (0)
            UNION ALL
            SELECT n + 1
            FROM hours
            WHERE n < 23
        ),
        buckets AS (
            SELECT ((CAST(strftime('%s', 'now') AS INTEGER) / 3600) - n) * 3600000 AS start_ms
            FROM hours
        )
        SELECT strftime('%H:00', start_ms/1000, 'unix_epoch', 'localtime') 
            AS hour,
            COUNT(messages.id) AS messages
        FROM buckets
        LEFT JOIN messages
            ON messages.timestamp >= buckets.start_ms
            AND messages.timestamp < buckets.start_ms + 3600000
        GROUP BY start_ms
        ORDER BY start_ms ASC
    `);

    const avg = db.prepare(`
        WITH RECURSIVE
        calendar(day) AS (
            SELECT date(MIN(timestamp)/1000, 'unixepoch', 'localtime')
            FROM messages
            UNION ALL
            SELECT date(day, '+1 day')
            FROM calendar
            WHERE day < date('now', 'localtime')
        ),
        hours(hour) AS (
            VALUES (0)
            UNION ALL
            SELECT hour + 1
            FROM hours
            WHERE hour < 23
        ),
        daily_counts AS (
            SELECT
                date(timestamp / 1000, 'unixepoch', 'localtime') AS day,
                CAST(strftime(
                        '%H', timestamp/1000, 'unixepoch', 'localtime'
                    ) AS INTEGER
                ) AS hour,
                COUNT(*) AS messages
            FROM messages
            GROUP BY day, hour
        )
        SELECT
            hours.hour,
            ROUND(AVG(COALESCE(daily_counts.messages, 0)), 2) AS average
        FROM calendar
        CROSS JOIN hours
        LEFT JOIN daily_counts
            ON daily_counts.day = calendar.day
            AND daily_counts.hour = hours.hour
        GROUP BY hours.hour
        ORDER BY hours.hour ASC 
    `).all();
    // return db.prepare(`
    //     SELECT
    //         CAST(strftime(
    //             '%H',
    //             timestamp/1000,
    //             'unixepoch',
    //             'localtime'
    //         ) AS INTEGER) AS hour,
    //         COUNT(*) AS messages
    //     FROM messages
    //     GROUP BY hour
    //     ORDER BY hour ASC
    // `).all();

    //TODO: future additions:
    // return msgs per hr for the past n days (maybe 3-7?)
    // display in multi-column bar chart on front end
}

export function getTotalCount(){
    const allTime = db.prepare(`
    SELECT
        COUNT(*) AS total,
        MIN(timestamp) AS firstMsg
    FROM messages`).get() as {
        total: number,
        firstMsg: number | null
    };

    const currentWeek = db.prepare(`
    SELECT COUNT(*) AS total
    FROM messages
    WHERE timestamp >= (
        strftime('%s', 'now', 'localtime', 'weekday 1', '-7 days', 'start of day')*1000
        ) AND
    timestamp < (
        strftime('%s', 'now', 'localtime', 'weekday 1', 'start of day')*1000
        );
    `).get() as {total: number}

    return {
        allTime: {
            total: allTime.total,
            firstMsg: allTime.firstMsg ? new Date(allTime.firstMsg).toISOString() : null,
        },
        currentWeek: currentWeek.total
    }
}

export function getWeekdayCount() {
    const allTime = db.prepare(`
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

    const current = db.prepare(`
        WITH RECURSIVE weekdays(weekday) AS (
            VALUES (0)
            UNION ALL
            SELECT weekday + 1
            FROM weekdays
            WHERE weekday < 6    
        ),
        latestDates AS (
            SELECT 
                weekday,
                date('now', 'localtime', '-' || (
                        (CAST(strftime('%w', 'now', 'localtime') AS INTEGER)
                    - weekday + 7) % 7
                    ) || ' days'
                ) AS day
            FROM weekdays
        ),
        daily AS (
            SELECT
                date(
                    timestamp/1000,
                    'unixepoch',
                    'localtime'
                    ) AS day,
                COUNT(*) AS messages
                FROM messages
                GROUP BY day
        )
    
        SELECT
            latestDates.weekday,
            COALESCE(daily.messages, 0) AS messages
        FROM latestDates
        LEFT JOIN daily ON latestDates.day = daily.day
        ORDER BY latestDates.weekday ASC
    `).all();

    const avg = db.prepare(`
        SELECT
            weekday,
            ROUND(AVG(messages), 2) AS average
        FROM (
            SELECT
                CAST(strftime(
                    '%w',
                    timestamp/1000,
                    'unixepoch',
                    'localtime'    
                ) AS INTEGER) AS weekday,
            date(
                timestamp/1000,
                'unixepoch',
                'localtime'
            ) AS day,
            COUNT(*) AS messages
            FROM messages
            GROUP BY day
        )
        GROUP BY weekday
        ORDER BY weekday ASC
    `).all();

    return {
        allTime: allTime,
        current: current,
        avg: avg
    }
}


