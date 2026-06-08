#!/bin/sh

npm i -g npm@8.19.4

npm install --legacy-peer-deps

# Start with HMR enabled and faster polling
npm run start:local:hmr
