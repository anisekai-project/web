FROM node:lts AS build

WORKDIR /source
ADD . .
RUN yarn install && yarn build

FROM node:lts AS service

WORKDIR /app
COPY --from=build /source/.output .

ENTRYPOINT ["node", "server/index.mjs"]
