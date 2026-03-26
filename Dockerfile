########################
# BUILD STAGE
########################

FROM node:20-alpine AS builder
WORKDIR /app

# Cài dumb-init (nếu cần khi build scripts)
RUN apk add --no-cache dumb-init

# Copy package files trước để tận dụng cache
COPY package*.json ./

# Cài full dependencies để build
RUN npm ci

# Copy source code
COPY . .

# Build NestJS
RUN npm run build

# Chuyển sang production mode và chỉ giữ production deps
ENV NODE_ENV=production
RUN npm ci --omit=dev && npm cache clean --force


########################
# PRODUCTION STAGE
########################
FROM node:20-alpine

WORKDIR /app

# Cài dumb-init cho proper signal handling
RUN apk add --no-cache dumb-init

# Tạo non-root user
RUN addgroup -S nodejs -g 1001 \
  && adduser -S nestjs -u 1001 -G nodejs

ENV NODE_ENV=production

COPY --chown=nestjs:nodejs --from=builder /app/src/generated/i18n.generated.ts ./src/generated/i18n.generated.ts
COPY --chown=nestjs:nodejs --from=builder /app/src/i18n ./src/i18n
COPY --chown=nestjs:nodejs --from=builder /app/node_modules ./node_modules
COPY --chown=nestjs:nodejs --from=builder /app/dist ./dist
COPY --chown=nestjs:nodejs --from=builder /app/package.json ./package.json

USER nestjs

EXPOSE 56000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:56000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

CMD ["dumb-init", "node", "dist/main.js"]