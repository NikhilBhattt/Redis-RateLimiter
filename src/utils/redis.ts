import { createClient } from "redis";
import type { RedisClientType } from "redis";

const client: RedisClientType = createClient({
  url: "redis://localhost:6379",
});

client.on("error", (err: Error) => console.error("Redis error:", err));

async function connectRedis(): Promise<void> {
  try {
    await client.connect();
    console.log("Redis connected!");
  } catch (error) {
    console.error("Error connecting to Redis:", error);
    throw error;
  }
}

export { client, connectRedis };
