import "dotenv/config";

function requiredEnv(key: string): string{
    const value = process.env[key];

    if(!value){
        throw new Error(`Missing required env variable ${key}`);
    }

    return value;
}

export const config = {
    account: requiredEnv("ACCOUNT_PHONE"),
    targetGroupId: requiredEnv("GROUP_ID")
}