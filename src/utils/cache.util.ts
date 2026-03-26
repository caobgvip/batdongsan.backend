import { CacheKey } from '../constants/cache.constant';

export const createCacheKey = (key: CacheKey, ...args: string[]): string => {
  return key.replace(/%s/g, () => args.shift() || '');
};
