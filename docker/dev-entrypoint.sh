#!/bin/sh
set -e

export NODE_ENV=development

if [ ! -x node_modules/.bin/nest ]; then
  echo "Installing dependencies (including dev)..."
  npm ci --include=dev
fi

exec npm run start:dev
