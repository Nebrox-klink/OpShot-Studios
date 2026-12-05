# Brukes av Railway, Fly.io eller egen server. Render kan bruke render.yaml i rotmappen i stedet.
FROM node:22-alpine
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY app ./app
COPY server/server.js server/food.js server/recipe.js server/connect.js server/ai.js ./server/
COPY server/sources ./server/sources
ENV NODE_ENV=production \
    PORT=8080 \
    PC_DATA=/data/db.json
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1
CMD ["node", "server/server.js"]
