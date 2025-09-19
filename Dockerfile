# Use Node.js 22 as base image
FROM node:22-alpine

# Install pnpm globally
RUN npm install -g pnpm

# Install Python and build tools for native dependencies
RUN apk add --no-cache python3 py3-pip make g++ ffmpeg curl

# Create app directory
WORKDIR /usr/src/app

# Copy package files (pnpm uses pnpm-lock.yaml)
COPY package*.json pnpm-lock.yaml* ./

# Install dependencies using pnpm
RUN pnpm install --frozen-lockfile

# Copy app source
COPY . .

# Create downloads directory
RUN mkdir -p /usr/src/app/downloads

# Set default port (can be overridden by environment variable)
ENV PORT=3000

# Expose port from environment variable
EXPOSE $PORT

# Health check using environment variable
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:$PORT/health || exit 1

# Start the application using pnpm
CMD ["pnpm", "start"]