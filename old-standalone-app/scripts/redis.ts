import Redis from 'ioredis';

const env = Bun.env;
const url = env.REDIS_URL || 'redis://localhost:6379';
const redis = new Redis(url);

async function redisOperation() {
  const [action, arg1, arg2] = Bun.argv.slice(2);

  try {
    switch (action) {
      case 'test':
        await redis.ping();
        console.log(`✅ Redis connection to '${url}' successful!`);
        break;
      case 'set':
        if (!arg1 || !arg2) {
          console.error('❌ Key and Value required');
          return;
        }
        await redis.set(arg1, arg2);
        console.log(`✅ Redis set: ${arg1} = ${arg2}`);
        break;
      case 'get': {
        if (!arg1) {
          console.error('❌ Key required');
          return;
        }
        const val = await redis.get(arg1);
        console.log(`🔍 Redis get: ${arg1} = ${val ?? '(not found)'}`);
        break;
      }
      default:
        console.error(`Unknown redis action: ${action}`);
    }
  } catch (err: any) {
    console.error(`❌ Redis error: ${err.message}`);
  } finally {
    redis.disconnect();
  }
}

await redisOperation();
