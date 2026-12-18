#!/bin/bash
# One learner run: start the app on loopback, run Playwright, report CPU used by the whole process tree.
set -u
BASE="$(cd "$(dirname "$0")" && pwd)"
cd "$BASE"
export PLAYWRIGHT_BROWSERS_PATH=0 FORCE_COLOR=0 CI=1
rm -rf out && mkdir -p out
node app/server.mjs > out/app.log 2>&1 &
APP=$!
for i in $(seq 1 100); do (exec 3<>/dev/tcp/127.0.0.1/4173) 2>/dev/null && break; sleep 0.05; done
echo "@@APP_READY $(date +%s%3N)"
TIMEFORMAT='@@CPU real=%R user=%U sys=%S'
time timeout -s KILL "${INFRA_TIMEOUT:-45}" ./node_modules/.bin/playwright test
EC=$?
echo "@@EXIT $EC"
kill "$APP" 2>/dev/null
exit 0
