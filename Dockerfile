FROM node:22-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY server/package*.json ./server/
RUN npm --prefix server ci --omit=dev
COPY server/ ./server/
COPY database/ ./database/
COPY --from=client-build /app/client/dist ./client/dist

ENV NODE_ENV=production
ENV SERVE_CLIENT=true
ENV PORT=5000

EXPOSE 5000
CMD ["node", "server/src/server.js"]
