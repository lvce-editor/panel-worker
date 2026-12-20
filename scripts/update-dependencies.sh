#!/bin/bash

cd $(dirname "$0")
cd ..

command_exists(){
  command -v "$1" &> /dev/null
}

if ! command_exists "ncu"; then
    echo "npm-check-updates is not installed"
    npm i -g npm-check-updates
else
    echo "ncu is installed"
fi

function updateDependencies {
  echo "updating dependencies..."
  ncu -u --cooldown 7 --reject "@lvce-editor/*" -x @babel/preset-typescript -x @lvce-editor/test-with-playwright -x @types/node -x rollup -x typescript &&
  ncu -u --filter "@lvce-editor/*" -x @lvce-editor/test-with-playwright
}

                                                       updateDependencies             &&
cd packages/build                                   && updateDependencies && cd ../.. &&
cd packages/e2e                                     && updateDependencies && cd ../.. &&
cd packages/server                                  && updateDependencies && cd ../.. &&
cd packages/panel-worker                            && updateDependencies && cd ../.. &&
npm install                                         &&

echo "Great Success!"

sleep 2
