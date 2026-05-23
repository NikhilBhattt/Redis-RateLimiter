import { client } from "../utils/redis.ts";
import type { Request, Response, NextFunction } from "express";

const CAPACITY = 5;
const REFILL_RATE = 0.5;

export const redisRateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const ip: string | undefined = req.ip;

  if (!ip) {
    return res.status(400).json({
      msg: "Unable to determine IP address!\n Please try again later.",
    });
  }

  const key: string = `ratelimit:${ip}`;
  const now: number = Date.now();

  try {
    const bucket = await client.hGetAll(key);

    let tokens: number;
    let lastRefill: number;

    if (!bucket.tokens) {
      tokens = CAPACITY;
      lastRefill = now;
    } else {
      tokens = parseInt(bucket.tokens);
      lastRefill = parseInt(bucket.lastRefill ?? String(now), 10);

      // refill logic
      const elapsed = (now - lastRefill) / 1000;
      const refill = elapsed * REFILL_RATE;

      tokens = Math.min(CAPACITY, tokens + refill);
      lastRefill = now;
    }

    if (tokens < 1) {
      return res
        .status(429)
        .json({ msg: "Too many requests, please try again later." });
    }

    tokens -= 1;

    await client.hSet(key, { tokens, lastRefill });

    await client.expire(key, 60); // Set TTL of 60 seconds
    next();
  } catch (err) {
    console.error("Error in Redis Rate Limiter:", err);
    res.status(500).json({ msg: "Internal server error" });
  }
};
