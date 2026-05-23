
# Redis Rate Limiter Example

This repository demonstrates a TypeScript + Express API using Redis for:

- token-bucket rate limiting per IP
- response caching for the `/products` endpoint

**Goal:** show a simple Redis-backed middleware pattern for request throttling and cached reads.

## Features

- Token-bucket rate limiter using Redis hashes
- Refill rate of `0.5` tokens per second and burst capacity of `5`
- Cached `/products` response with a 60-second TTL
- Minimal modular TypeScript structure

## Tech Stack

- Node.js + TypeScript
- Express
- Redis (official `redis` client)

## Prerequisites

- Node.js 18+ recommended
- Redis running locally on `localhost:6379`

If you want to use a remote Redis server, update the URL in `src/utils/redis.ts`.

## Install

```bash
npm install
```

## Run

```bash
npm run nodemon
```

Or run directly with `ts-node`:

```bash
npx ts-node src/app.ts
```

## API Endpoints

- `GET /` — health check, returns `{ msg: "Hello from server!" }`
- `GET /products` — returns a list of products, cached in Redis for 60 seconds

Example:

```bash
curl http://localhost:8000/
curl http://localhost:8000/products
```

## Rate Limiter Behavior

The middleware in `src/middleware/redisRateLimiter.ts` uses a token bucket stored in Redis:

- `CAPACITY = 5`
- `REFILL_RATE = 0.5` tokens/second
- request allowed only when at least one token is available
- token counts are stored in a Redis hash and refilled based on time elapsed
- requests exceeding available tokens return `429 Too Many Requests`

## Files of Interest

- `src/app.ts` — app entrypoint, Redis connection, routes, and middleware registration
- `src/middleware/redisRateLimiter.ts` — IP-based token bucket rate limiter
- `src/utils/redis.ts` — Redis client setup and connection helper
- `src/data/getProducts.ts` — sample product data loader

## Notes

- The rate limiter stores `tokens` and `lastRefill` in Redis to preserve state across requests.
- The cache key for `/products` is `products:all` and expires after 60 seconds.
- If you want environment configuration, add `REDIS_URL`, `RATE_LIMIT_CAPACITY`, and `REFILL_RATE` support.

## License

This project is provided as-is for learning/demo purposes.
