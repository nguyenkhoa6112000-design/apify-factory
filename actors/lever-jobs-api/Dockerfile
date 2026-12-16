FROM apify/actor-node:22

COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY . ./
CMD ["node", "--max-old-space-size=160", "src/main.mjs"]
