import {config} from "./config.js";
import {recordMsgs} from "./database/index.js";
import {startListener} from "./signal/listener.js";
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

process.on("SIGINT", () => {
    console.log("[app] killing myself")
    listener.stop();
    api.close();
    process.exit(0);
})