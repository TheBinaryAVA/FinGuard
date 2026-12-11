FROM node:22-alpine AS build
WORKDIR /app
COPY server/package.json server/package.json
COPY server/tsconfig.json server/tsconfig.json
COPY server/src server/src
COPY server/docs server/docs
RUN npm install --prefix server
RUN npm run build --prefix server

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/server/dist ./dist
COPY --from=build /app/server/docs ./docs
COPY --from=build /app/server/package.json ./package.json
RUN npm install --omit=dev
EXPOSE 4000
CMD ["node", "dist/server.js"]
