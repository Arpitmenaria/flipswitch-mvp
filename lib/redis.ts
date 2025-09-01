import Redis from "ioredis";

let redis: Redis;
declare global {
  // eslint-disable-next-line no-var
  var _redis: Redis | undefined;
}

if (!global._redis) {
  const url = process.env.REDIS_URL || "redis://localhost:6379";
  global._redis = new Redis(url);
}

redis = global._redis;
export default redis;

export const PUBSUB_CHANNEL = "flags_updated";
