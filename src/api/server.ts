import express from "express";
import {getWeekdayCount, getTotalCount, getHourlyCount, getDailyCount} from "../anal/queries";
import "dotenv/config";
import path from "node:path";
import {fileURLToPath} from "node:url";

function requiredEnv(key: string): string{
    const value = process.env[key];

    if(!value){
        throw new Error(`Missing required env variable ${key}`);
    }

    return value;
}

export function startServer(port =requiredEnv("API_PORT")){
    const app = express();

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    app.use(express.static(path.resolve(__dirname, "../../public")));

    app.disable("x-powered-by");

    app.get("/api/health", (_req, res) => {
        res.json({
            status: "ok",
            timestamp: new Date().toISOString()
        });
    });

    app.get("/api/stats/total", (_req, res) => {
        res.json({
            totalMessages: getTotalCount()
        });
    });

    app.get("/api/stats/daily", (req, res) => {
        const days = Number(req.query.days ?? 30);

        if(!Number.isInteger(days) || days < 1 || days > 365){
            res.status(400).json({
                error: "ya just pulling days outa ur ass? between 1 n 365 only"
            });
            return;
        }

        res.json({
            days,
            data: getDailyCount(days)
        });
    });

    app.get("/api/stats/hourly", (_req, res) => {
        res.json(getHourlyCount());
    });

    app.get("/api/stats/weekday", (_req, res) => {
        res.json(getWeekdayCount());
    });

    return app.listen(Number(port), "127.0.0.1", ()=>{
        console.log(`[api] i'm in your fucking walls http://localhost:${port}`);
    });
}