FROM mcr.microsoft.com/playwright:v1.66.0-noble
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY codecept.conf.js ./
COPY demo/ demo/
COPY tests/ tests/
ENV CI=true
