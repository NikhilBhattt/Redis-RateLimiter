import { client } from "../utils/redis.ts";
import type { Request, Response, NextFunction } from "express";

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

  try {
    const count: number = (await client.incr(key)) as number;
    if (count === 1) {
      await client.expire(key, 60); // Set TTL of 60 seconds
    }
    if (count > 5) {
      return res
        .status(429)
        .json({ msg: "Too many requests, please try again later." });
    }
    next();
  } catch (err) {
    console.error("Error in Redis Rate Limiter:", err);
    res.status(500).json({ msg: "Internal server error" });
  }
};
