/**
 * MOCK REDIS SERVICE
 * Simulates a fast in-memory cache layer for board state.
 * In production, this would use the 'ioredis' library.
 */

class MockRedis {
  private cache: Map<string, string> = new Map();

  async get(key: string): Promise<string | null> {
    console.log(`[Redis] GET ${key}`);
    return this.cache.get(key) || null;
  }

  async set(key: string, value: string, ttl: number = 3600): Promise<void> {
    console.log(`[Redis] SET ${key} (TTL: ${ttl}s)`);
    this.cache.set(key, value);
  }

  async del(key: string): Promise<void> {
    console.log(`[Redis] DEL ${key}`);
    this.cache.delete(key);
  }
}

export const redis = new MockRedis();
