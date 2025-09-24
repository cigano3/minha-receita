import redis from "@/lib/redis";

export async function checkRate(ip: string, key: string, maxPerMin = 5) {
  const bucket = `rl:${key}:${ip}`;
  const count = await redis.incr(bucket);
  if (count === 1) {
    await redis.expire(bucket, 60);
  }
  return count <= maxPerMin;
}


