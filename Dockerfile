FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY extension ./extension
USER node
ENTRYPOINT ["node", "bin/era835-mcp.mjs"]
