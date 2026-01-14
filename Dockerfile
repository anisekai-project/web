FROM node:lts AS build

WORKDIR /source
ADD . .
RUN yarn install && yarn build

FROM node:lts AS service

ARG project="website"

WORKDIR /app

COPY --from=build /source/$project/.output .

ENTRYPOINT ["node", "server/index.mjs"]
