# Multi-stage build for GeoGuessColab
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/
COPY frontend/package.json ./frontend/

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Build shared package
FROM base AS shared-builder
WORKDIR /app
COPY shared/ ./shared/
RUN cd shared && npm ci && npm run build

# Build server
FROM base AS server-builder
WORKDIR /app
COPY --from=shared-builder /app/shared ./shared
COPY server/ ./server/
RUN cd server && npm ci && npm run build

# Build frontend
FROM base AS frontend-builder
WORKDIR /app
COPY --from=shared-builder /app/shared ./shared
COPY frontend/ ./frontend/
RUN cd frontend && npm ci && npm run build

# Production image
FROM base AS runner
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs

# Copy built applications
COPY --from=server-builder --chown=nodejs:nodejs /app/server/dist ./server/dist
COPY --from=server-builder --chown=nodejs:nodejs /app/server/node_modules ./server/node_modules
COPY --from=server-builder --chown=nodejs:nodejs /app/server/package.json ./server/package.json
COPY --from=server-builder --chown=nodejs:nodejs /app/server/prisma ./server/prisma

COPY --from=frontend-builder --chown=nodejs:nodejs /app/frontend/dist ./public

# Create necessary directories
RUN mkdir -p /app/data /app/public/images && chown -R nodejs:nodejs /app/data /app/public

# Copy environment file template
COPY env.example .env.example

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Switch to non-root user
USER nodejs

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["node", "server/dist/index.js"]
