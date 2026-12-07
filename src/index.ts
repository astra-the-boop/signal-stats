import {config} from "./config.js";
import {recordMsgs} from "./database/index.js";
import {startListener} from "./signal/listener.js";
import {getDailyCount, getHourlyCount, getTotalCount, getWeekdayCount} from "./anal/queries.js";
import {startServer} from "./api/server.js";

console.log("starting this bitchassed fuckin thing");
const api = startServer();

const listener = startListener(
    config.account,
    (groupId, timestamp) => {
        if (groupId !== config.targetGroupId) return;

        recordMsgs(groupId, timestamp);

        console.log(
            `message countttted | ${new Date(timestamp).toLocaleString()}`
        );
    }
);

// console.log(`Total: ${getTotalCount()}`);
// console.log("=== daily count ===");
// console.table(getDailyCount());
// console.log("=== hourly count ===");
// console.table(getHourlyCount());
// console.log("=== weekday count ===");
// console.table(getWeekdayCount());

process.on("SIGINT", () => {
    console.log("[app] killing myself")
    listener.stop();
    api.close();
    process.exit(0);
})