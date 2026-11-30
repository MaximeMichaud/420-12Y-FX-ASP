FROM node:26.13.1-trixie-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src ./src
COPY seeders ./seeders
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
