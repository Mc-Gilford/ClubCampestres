FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node . .
USER node
ENV NODE_ENV=production
ENV PORT=4173
EXPOSE 4173
CMD ["node", "server.mjs"]
