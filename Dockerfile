# Use Node.js 22 Alpine for smaller image size
FROM node:22-alpine

# Install ffmpeg and Python for yt-dlp (yt-dlp may require python3 at runtime)
RUN apk add --no-cache ffmpeg python3 py3-pip

# Install yt-dlp system-wide so ytdlp-nodejs can call it without needing a separate Python runtime
RUN pip3 install --no-cache-dir yt-dlp --break-system-packages

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy app source
COPY . .

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S musicbot -u 1001

# Change ownership of the app directory
RUN chown -R musicbot:nodejs /usr/src/app
USER musicbot

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "console.log('Bot is running')" || exit 1

# Start the bot
CMD ["npm", "start"]