import express from "express";
import {getWeekdayCount, getTotalCount, getHourlyCount, getDailyCount} from "../anal/queries";
import "dotenv/config";

function requiredEnv(key: string): string{
    const value = process.env[key];

    if(!value){
        throw new Error(`Missing required env variable ${key}`);
    }

    return value;
}

export function startServer(port =requiredEnv("API_PORT")){
    const app = express();
    app.disable("x-powered-by");

    app.get("/api/health", (_req, res) => {
        res.json({
            status: "ok",
            timestamp: new Date().toISOString()
        });
    });
}