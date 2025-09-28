#!/bin/sh

ssh ubuntu@172.31.84.186 <<EOF 
  echo 'ENTERING APPLICATION FOLDER'

  cd ~/FindChow-Backend

  echo 'Pulling latest commit'

  git pull origin master

  echo 'INSTALLING APPLICATION PACKAGES'

  yarn install

  echo 'BUILDING PACKAGES'

  yarn run build

  yarn run mov

  echo 'RESTARTING THE APPLICATION'

  pm2 restart findchow

  exit
  
EOF