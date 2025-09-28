#! /bin/bash

yarn run build

cp src/utils/admin.json dist/utils/admin.json

yarn start