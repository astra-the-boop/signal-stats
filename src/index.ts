import {config} from "./config.js";
import {recordMsgs} from "./database";
import {startListener} from "./signal/listener.js";

console.log("starting this bitchassed fuckin thing");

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
    listener.kill("SIGTERM");
    process.exit(0);
})