# Demo image for TMAS container scanning.
# Dependencies in app/package.json are intentionally outdated so that the
# vulnerability scanner has something to report.
FROM node:20-alpine

WORKDIR /app

COPY app/package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY app/index.js ./
COPY app/.env.example ./.env.example

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "index.js"]
