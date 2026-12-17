import {ChildProcess, spawn} from "node:child_process";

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

const timeout = 5000;

export function startListener(
    account: string,
    onMessage: (
        groupId: string,
        timestamp: number,
    ) => void
) {
    let stopped = false;
    let process: ChildProcess|undefined;

    async function run(): Promise<void>{
        while(!stopped){
            console.log("[signal] booting this fucker up");

            process = spawn("signal-cli", [
                "-a", account,
                "jsonRpc",
                "--ignore-attachments",
                "--ignore-stories",
                "--ignore-avatars"
            ]);

            let buffer = "";

            process.stdout?.setEncoding("utf8");

            process.stdout?.on("data", (chunk: string) => {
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

            process.stderr?.on("data", (data: Buffer) => {
                console.error("[Signal]", data.toString().trim());
            });

            await new Promise<void>((res) => {
                process!.once("exit", (code, signal) => {
                    console.log(`[signal] Process exited (code=${code}, signal=${signal})`);
                    res();
                })

                process!.once("error", (error)=>{
                    console.error("[signal] Spawn error: ", error);
                    res();
                })
            });

            process = undefined;

            if(!stopped){
                console.log(`[signal] restarting in ${timeout/1000}s...`);

                await new Promise(res => setTimeout(res, timeout));
            }
        }

        console.log("[signal] listener stopped")
    }

    void run();

    return{
        stop(){
            stopped = true;
            process?.kill("SIGTERM");
        }
    };
}

//TODO: so fucking apparently if you leave signal-cli on for too long it uses a shitload of fucking RAM...
// why is it using 5 fucking gigabytes of memory... is there any way to fix this shit