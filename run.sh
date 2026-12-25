# run.sh name script : runs a playtest script with the shared helpers
cat shots/lib.js shots/$1.js > shots/_$1.js; node shot.mjs shots/_$1.js 2>&1 | grep -v "GPU stall"
