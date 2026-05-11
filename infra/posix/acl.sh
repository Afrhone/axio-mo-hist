#!/usr/bin/env bash
set -euo pipefail
base=${1:-/srv/axiomohist}
setfacl -Rm g:provapi:rwx ${base}/logs ${base}/profiles
setfacl -Rm g:promote:rwx ${base}/promotions ${base}/graph
setfacl -Rm u:provapi:r-x ${base}/graph
setfacl -Rm u:promote:r-x ${base}/logs
getfacl ${base}/logs ${base}/promotions ${base}/graph ${base}/profiles
