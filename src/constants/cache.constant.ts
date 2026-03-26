export enum CacheKey {
  SESSION_BLACKLIST = 'auth:session-blacklist:%s', // %s: sessionId
  PASSWORD_RESET = 'auth:token:%s:password', // %s: userId
}
