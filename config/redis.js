import Redis from "ioredis";

const redisUrl = process.env.REDIS_URI || "redis://localhost:6379";

export const redis = new Redis(redisUrl);
