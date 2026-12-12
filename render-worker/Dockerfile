FROM node:20-alpine
RUN apk add --no-cache ffmpeg
WORKDIR /app
COPY package.json worker.mjs ./
CMD ["node", "worker.mjs"]