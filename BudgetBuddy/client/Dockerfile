FROM node:22-alpine AS build
WORKDIR /app
COPY client/package.json client/package.json
COPY client/index.html client/index.html
COPY client/vite.config.ts client/vite.config.ts
COPY client/tsconfig.json client/tsconfig.json
COPY client/src client/src
RUN npm install --prefix client
RUN npm run build --prefix client

FROM nginx:1.27-alpine
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
