import {spawn} from "node:child_process";

interface SignalEnvelope {
    timestamp?: number;

    dataMessage?:{
        timestamp?: number;
        groupInfo?:{
            groupId?: string;
        };
    };

    syncMessage?: {
        sentMessage?: {
            timestamp?: number;
            groupInfo?: {
                groupId?: string;
            }
        }
    }
}

interface SignalEvent{
    method?: string;
    params?: {
        envelope?: SignalEnvelope;
        result?: {
            envelope?: SignalEnvelope;
        }
    }
}

export function startListener(
    account: string,
    onMessage: (
        groupId: string,
        timestamp: number,
    ) => void
) {
    const process = spawn("signal-cli", [
        "-a", account,
        "jsonRpc",
        "--ignore-attachments",
        "--ignore-stories",
        "--ignore-avatars"
    ]);


    let buffer = "";

    process.stdout.setEncoding("utf8");

    process.stdout.on("data", (chunk: string) => {
        buffer += chunk;

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
            if (!line.trim()) continue;

            try {
                const event = JSON.parse(line) as SignalEvent;

                if (event.method !== "receive") continue;

                const envelope =
                    event.params?.envelope ??
                    event.params?.result?.envelope;

                if (!envelope) continue;

                const incoming = envelope.dataMessage;
                const outgoing = envelope.syncMessage?.sentMessage;

                const message = incoming ?? outgoing;

                if (!message) continue;

                const groupId = message.groupInfo?.groupId;
                const timestamp = message.timestamp ?? envelope.timestamp;

                if (!groupId || timestamp == null) continue;

                onMessage(groupId, timestamp);

                if(envelope.syncMessage){
                    // vvv === thingymajig ===
                    // console.log("!!! debugery !!! envelope metadata: ", {
                    //     envelopeKeys: Object.keys(envelope),
                    //     dataMessageKeys: Object.keys(envelope.dataMessage ?? {}),
                    //     sentMessageKeys: Object.keys(envelope.syncMessage?.sentMessage ?? {}),
                    // });


                    // vvv === incoming msg debug block ===
                    // console.log("!!!!DEBUGGGG!!! sync event:", {
                    //     syncKeys: Object.keys(envelope.syncMessage),
                    //     sentMessageKeys: Object.keys(
                    //         envelope.syncMessage.sentMessage ?? {}
                    //     ),
                    //     hasGroupInfo: !!envelope.syncMessage.sentMessage?.groupInfo,
                    //     groupId: envelope.syncMessage.sentMessage?.groupInfo?.groupId
                    // });
                }
            } catch (error) {
                console.error("Failed to parse Signal event:", error);
            }
        }
    });

    process.stderr.on("data", (data: Buffer) => {
        console.error("[Signal]", data.toString().trim());
    });

    process.on("error", (error) => {
        console.error("Signal process error:", error);
    });

    process.on("close", (code) => {
        console.log(`Signal process exited: ${code}`);
    });

    return process;
}