import express from "express";
import type { Request, Response } from "express";
import { client, connectRedis } from "./utils/redis.ts";
import { redisRateLimiter } from "./middleware/redisRateLimiter.ts";

import { getProducts } from "./data/getProducts.ts";
import type { ProductType } from "./data/getProducts.ts";


await connectRedis();

const app: express.Application = express();

app.use(express.json());

// rate limiter middleware
app.use(redisRateLimiter);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ msg: "Hello from server!" });
});

app.get("/products", async (req: Request, res: Response) => {
  const cacheKey: string = "products:all";
  const cached: string | null = await client.get(cacheKey);

  if (cached)
    return res
      .status(200)
      .json({ source: "cache", products: JSON.parse(cached) });

  const products: ProductType[] = await getProducts();

  if (!products) {
    return res.status(500).json({ msg: "Error fetching products" });
  }

  await client.set(cacheKey, JSON.stringify(products), { EX: 60 });

  res.status(200).json({ source: "db", products: products });
});

app.listen(8000, () => console.log("Server running on PORT 8000"));
